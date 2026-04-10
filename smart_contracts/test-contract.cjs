/**
 * Quick test: call the Donation contract on local Hardhat node
 * Run: node test-contract.cjs
 */
const { ethers } = require('ethers');

const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';

// ABI — only the functions/events we need
const ABI = [
  "function donate(address payable _ngo) public payable",
  "function logDonation(address _ngo, uint256 _amount, string memory _paymentMethod, string memory _description) public",
  "event DonationReceived(address indexed donor, address indexed ngo, uint256 amount, string paymentMethod, string description)",
  "event FiatDonationLogged(address indexed donor, address indexed ngo, uint256 amount, string paymentMethod, string description, uint256 timestamp)"
];

// Hardhat test accounts (always the same on local node)
const DONOR_PRIVATE_KEY  = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'; // Account #0
const NGO_ADDRESS        = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'; // Account #1

async function main() {
  const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
  const donor    = new ethers.Wallet(DONOR_PRIVATE_KEY, provider);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, donor);

  console.log('\n========================================');
  console.log('  Donation Smart Contract — Live Test   ');
  console.log('========================================');
  console.log(`Donor  : ${donor.address}`);
  console.log(`NGO    : ${NGO_ADDRESS}`);
  console.log(`Contract: ${CONTRACT_ADDRESS}`);

  // --- TEST 1: Fiat/UPI donation log (no ETH moved) ---
  console.log('\n📝 Test 1: logDonation (simulates UPI payment of ₹500)...');
  const nonce1 = await provider.getTransactionCount(donor.address, 'latest');
  const logTx = await contract.logDonation(
    NGO_ADDRESS,
    500,           // amount (₹500 — just a number, no ETH sent)
    'UPI',
    'Donation via UPI for education NGO',
    { nonce: nonce1 }
  );
  const logReceipt = await logTx.wait();
  console.log(`✅ logDonation TX Hash : ${logTx.hash}`);
  console.log(`   Block Number        : ${logReceipt.blockNumber}`);
  console.log(`   Gas Used            : ${logReceipt.gasUsed.toString()}`);

  // Decode the emitted event
  const logEvent = logReceipt.logs
    .map(log => { try { return contract.interface.parseLog(log); } catch { return null; } })
    .find(e => e && e.name === 'FiatDonationLogged');
  if (logEvent) {
    console.log(`   Event: FiatDonationLogged`);
    console.log(`     donor  : ${logEvent.args.donor}`);
    console.log(`     ngo    : ${logEvent.args.ngo}`);
    console.log(`     amount : ${logEvent.args.amount.toString()}`);
    console.log(`     method : ${logEvent.args.paymentMethod}`);
  }

  // --- TEST 2: Real ETH donation ---
  console.log('\n💸 Test 2: donate() (sends 0.01 ETH to NGO wallet)...');
  const ngoBalanceBefore = await provider.getBalance(NGO_ADDRESS);
  const nonce2 = await provider.getTransactionCount(donor.address, 'latest');
  const donTx = await contract.donate(NGO_ADDRESS, {
    value: ethers.parseEther('0.01'),
    nonce: nonce2
  });
  const donReceipt = await donTx.wait();
  const ngoBalanceAfter = await provider.getBalance(NGO_ADDRESS);

  console.log(`✅ donate TX Hash      : ${donTx.hash}`);
  console.log(`   Block Number        : ${donReceipt.blockNumber}`);
  console.log(`   Gas Used            : ${donReceipt.gasUsed.toString()}`);
  console.log(`   NGO balance before  : ${ethers.formatEther(ngoBalanceBefore)} ETH`);
  console.log(`   NGO balance after   : ${ethers.formatEther(ngoBalanceAfter)} ETH`);
  console.log(`   ETH received by NGO : ${ethers.formatEther(ngoBalanceAfter - ngoBalanceBefore)} ETH`);

  console.log('\n========================================');
  console.log('  All tests PASSED ✅                    ');
  console.log('========================================\n');
}

main().catch(err => {
  console.error('\n❌ Test FAILED:', err.message);
  process.exit(1);
});
