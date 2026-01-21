const ethers = require('ethers');
require('dotenv').config();
const fs = require('fs');

// Load environment variables
const RPC_URL = process.env.BASE_RPC_URL;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const PRIVATE_KEY_1 = process.env.PRIVATE_KEY_1;
const PRIVATE_KEY_2 = process.env.PRIVATE_KEY_2;
const PRIVATE_KEY_3 = process.env.PRIVATE_KEY_3;

// Load ABI
const ABI = JSON.parse(fs.readFileSync('./abi.json', 'utf8'));

// Setup provider
const provider = new ethers.JsonRpcProvider(RPC_URL);

// Create wallet instances for all three players
const wallet1 = new ethers.Wallet(PRIVATE_KEY_1, provider);
const wallet2 = new ethers.Wallet(PRIVATE_KEY_2, provider);
const wallet3 = new ethers.Wallet(PRIVATE_KEY_3, provider);

const wallets = [wallet1, wallet2, wallet3];
const playerNames = ['Player 1', 'Player 2', 'Player 3'];

// Contract instance for each player
const getContractInstance = (wallet) => {
  return new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);
};

// Get current game state
async function getGameState() {
  try {
    const contract = getContractInstance(wallet1);
    const state = await contract.getGameState();
    console.log('\n=== GAME STATE ==="');
    console.log(`Current Number: ${state.number}`);
    console.log(`Current Turn: ${state.turn}`);
    console.log(`Winner: ${state.winnerAddress}`);
    console.log(`Game Active: ${state.active}`);
    console.log(`Winning Number: ${await contract.WINNING_NUMBER()}`);
    return state;
  } catch (error) {
    console.error('Error getting game state:', error.message);
  }
}

// Player calls next number
async function callNextNumber(playerIndex) {
  try {
    if (playerIndex < 0 || playerIndex > 2) {
      throw new Error('Invalid player index (0-2)');
    }

    const wallet = wallets[playerIndex];
    const contract = getContractInstance(wallet);
    const playerName = playerNames[playerIndex];

    console.log(`\n${playerName} is calling nextNumber...`);
    const tx = await contract.callNextNumber();
    console.log(`Transaction hash: ${tx.hash}`);
    console.log(`Waiting for confirmation...`);
    
    const receipt = await tx.wait();
    console.log(`✓ ${playerName} successfully called nextNumber!`);
    
    // Show updated game state
    await getGameState();
    return receipt;
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
}

// Reset the game
async function resetGame(playerIndex) {
  try {
    if (playerIndex < 0 || playerIndex > 2) {
      throw new Error('Invalid player index (0-2)');
    }

    const wallet = wallets[playerIndex];
    const contract = getContractInstance(wallet);
    const playerName = playerNames[playerIndex];

    console.log(`\n${playerName} is resetting the game...`);
    const tx = await contract.resetGame();
    console.log(`Transaction hash: ${tx.hash}`);
    console.log(`Waiting for confirmation...`);
    
    const receipt = await tx.wait();
    console.log(`✓ Game reset by ${playerName}!`);
    
    // Show updated game state
    await getGameState();
    return receipt;
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
}

// Play automated game (players take turns until someone wins)
async function playGame(rounds = 30) {
  try {
    console.log('\n========== STARTING GAME ==========');
    await getGameState();

    for (let i = 0; i < rounds; i++) {
      const playerIndex = i % 3; // Rotate between players
      await callNextNumber(playerIndex);

      // Check if game ended
      const state = await getGameState();
      if (!state.active) {
        console.log(`\n🎉 GAME WON! ${playerNames[playerIndex]} reached 21!`);
        break;
      }

      // Small delay between turns
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch (error) {
    console.error('Error playing game:', error.message);
  }
}

// Display player balances
async function showBalances() {
  try {
    console.log('\n=== WALLET BALANCES ==="');
    for (let i = 0; i < wallets.length; i++) {
      const balance = await provider.getBalance(wallets[i].address);
      const balanceInEth = ethers.formatEther(balance);
      console.log(`${playerNames[i]} (${wallets[i].address}): ${balanceInEth} ETH`);
    }
  } catch (error) {
    console.error('Error getting balances:', error.message);
  }
}

// Main execution - uncomment the function you want to run
async function main() {
  console.log('🎮 Number Sequence Game - Script');
  console.log(`Contract: ${CONTRACT_ADDRESS}`);
  console.log(`Network: Base`);

  // Uncomment the function you want to run:
  
  // 1. Show current game state
  // await getGameState();

  // 2. Show wallet balances
  // await showBalances();

  // 3. Player 1 calls next number (change 0 to 1 or 2 for other players)
  // await callNextNumber(0);

  // 4. Reset game (change 0 to 1 or 2 for other players)
  // await resetGame(0);

  // 5. Play full automated game
  // await playGame(25);

  console.log('\n✓ Script ready. Uncomment the desired function in main() to execute.');
}

main().catch(console.error);

// Export functions for external use
module.exports = {
  getGameState,
  callNextNumber,
  resetGame,
  playGame,
  showBalances,
  wallets,
  provider
};