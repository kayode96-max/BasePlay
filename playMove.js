const ethers = require('ethers');
require('dotenv').config();
const fs = require('fs');

async function playMove(playerIndex) {
  try {
    const RPC_URL = process.env.BASE_RPC_URL;
    const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
    const privateKeys = [
      process.env.PRIVATE_KEY_1,
      process.env.PRIVATE_KEY_2,
      process.env.PRIVATE_KEY_3
    ];
    const playerNames = ['Player 1', 'Player 2', 'Player 3'];

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(privateKeys[playerIndex], provider);
    const ABI = JSON.parse(fs.readFileSync('./abi.json', 'utf8'));
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

    console.log(`\n${playerNames[playerIndex]} is calling callNextNumber()...`);
    console.log(`Wallet: ${wallet.address}`);

    const tx = await contract.callNextNumber();
    console.log(`Transaction sent: ${tx.hash}`);
    console.log('Waiting for confirmation...');

    const receipt = await tx.wait();
    console.log(`✓ Transaction confirmed!`);
    console.log(`Gas used: ${receipt.gasUsed.toString()}`);

    // Show updated game state
    const state = await contract.getGameState();
    console.log('\nUpdated Game State:');
    console.log('Current Number:', state.number.toString());
    console.log('Current Turn:', state.turn);
    console.log('Game Active:', state.active);
    console.log('Winner:', state.winnerAddress !== '0x0000000000000000000000000000000000000000' ? state.winnerAddress : 'None');

  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Play as Player 1 (index 0)
playMove(0);
