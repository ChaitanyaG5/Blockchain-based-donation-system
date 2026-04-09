import { ethers } from 'ethers';

// Contract ABI (updated for logging fiat donations)
const donationAbi = [
    "function donate(address payable _ngo) public payable",
    "function logDonation(address _ngo, uint256 _amount, string memory _paymentMethod, string memory _description) public",
    "event DonationReceived(address indexed donor, address indexed ngo, uint256 amount, string paymentMethod, string description)",
    "event FiatDonationLogged(address indexed donor, address indexed ngo, uint256 amount, string paymentMethod, string description, uint256 timestamp)"
];

// Address of deployed contract (This will need to be updated after deployment)
// For now, if we don't have a contract yet, we'll implement direct transfer as fallback,
// but the plan was to use a contract. 
// However, since we might not have deployed it locally yet, 
// a direct transfer is safer for the demo out-of-the-box if no contract is supplied.
const CONTRACT_ADDRESS = "";

export const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
        try {
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const address = await signer.getAddress();

            return {
                connected: true,
                address: address,
                error: null
            };
        } catch (error) {
            return {
                connected: false,
                address: null,
                error: "User rejected connection or error occurred."
            };
        }
    } else {
        return {
            connected: false,
            address: null,
            error: "MetaMask is not installed. Please install it to use crypto donations."
        };
    }
};

export const sendTransaction = async (toAddress, amountETH) => {
    if (typeof window.ethereum === 'undefined') {
        return { success: false, error: "MetaMask not installed" };
    }

    if (!toAddress) {
        return { success: false, error: "NGO crypto wallet address is missing." };
    }

    try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const amount = ethers.parseEther(amountETH.toString());

        let tx;
        if (CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "") {
            // Use smart contract
            const contract = new ethers.Contract(CONTRACT_ADDRESS, donationAbi, signer);
            tx = await contract.donate(toAddress, { value: amount });
        } else {
            // Fallback: Direct ETH transfer if contract not set
            tx = await signer.sendTransaction({
                to: toAddress,
                value: amount
            });
        }

        const receipt = await tx.wait(); // Wait for confirmation
        return {
            success: true,
            txHash: receipt.hash
        };
    } catch (err) {
        console.error("Donation failed:", err);
        return { success: false, error: err.message || "Transaction failed" };
    }
};
