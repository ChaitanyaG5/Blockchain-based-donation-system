// This simplifies the Web3 interaction for the demo
// In production, use 'ethers' or 'web3.js'

export const connectWallet = async () => {
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Check if MetaMask is installed
    if (typeof window.ethereum !== 'undefined') {
        try {
            // Request account access
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            return {
                connected: true,
                address: accounts[0],
                error: null
            };
        } catch (error) {
            return {
                connected: false,
                address: null,
                error: "User rejected connection"
            };
        }
    } else {
        // Fallback for demo if no extension
        console.warn("MetaMask not found. simulating connection.");
        return {
            connected: true,
            address: "0xUser...DemoWallet",
            error: null
        };
    }
};

export const sendTransaction = async (toAddress, amountETH) => {
    console.log(`Initiating transaction to ${toAddress} for ${amountETH} ETH`);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network time

    // Return a mock transaction hash
    return {
        success: true,
        txHash: "0x" + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join("")
    };
};
