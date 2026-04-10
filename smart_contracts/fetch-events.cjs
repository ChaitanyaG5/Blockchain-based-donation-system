const { ethers } = require('ethers');

const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
const RPC_URL = 'http://127.0.0.1:8545';

const ABI = [
  "event FiatDonationLogged(address indexed donor, address indexed ngo, uint256 amount, string paymentMethod, string description, uint256 timestamp)"
];

async function main() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

  console.log('--- Fetching All Blockchain Events ---');
  
  // Fetch all "FiatDonationLogged" events from block 0 to latest
  const filter = contract.filters.FiatDonationLogged();
  const events = await contract.queryFilter(filter);

  if (events.length === 0) {
    console.log('No events found. Try making a donation first!');
    return;
  }

  events.forEach((event, index) => {
    const { donor, ngo, amount, paymentMethod, description, timestamp } = event.args;
    console.log(`\nEvent #${index + 1}`);
    console.log(`  Donor   : ${donor}`);
    console.log(`  NGO     : ${ngo}`);
    console.log(`  Amount  : ₹${amount}`);
    console.log(`  Method  : ${paymentMethod}`);
    console.log(`  Desc    : ${description}`);
    console.log(`  Time    : ${new Date(Number(timestamp) * 1000).toLocaleString()}`);
    console.log(`  Tx Hash : ${event.transactionHash}`);
  });
}

main().catch(console.error);
