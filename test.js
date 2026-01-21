const ethers = require('ethers');
require('dotenv').config();
const fs = require('fs');

async function test() {
  try {
    const RPC_URL = process.env.BASE_RPC_URL;
    const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
    const PRIVATE_KEY_1 = process.env.PRIVATE_KEY_1;

    console.log('Testing script connection...');
    console.log('Contract Address:', CONTRACT_ADDRESS);
    console.log('Network:', RPC_URL);

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet1 = new ethers.Wallet(PRIVATE_KEY_1, provider);
    const ABI = JSON.parse(fs.readFileSync('./abi.json', 'utf8'));
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet1);

    console.log('\n✓ Successfully connected to contract!');
    
    const state = await contract.getGameState();
    console.log('\nGame State:');
    console.log('Current Number:', state.number.toString());
    console.log('Current Turn:', state.turn);
    console.log('Game Active:', state.active);
    console.log('Winner:', state.winnerAddress);
    
    const winningNumber = await contract.WINNING_NUMBER();
    console.log('Winning Number:', winningNumber.toString());

  } catch (error) {
    console.error('Error:', error.message);
  }
}

test();
