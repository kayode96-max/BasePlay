const ethers = require('ethers');
require('dotenv').config();
const fs = require('fs');

const RPC_URL = process.env.BASE_RPC_URL;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const PRIVATE_KEYS = [
  process.env.PRIVATE_KEY_1,
  process.env.PRIVATE_KEY_2,
  process.env.PRIVATE_KEY_3
];
const PLAYER_NAMES = ['Player 1', 'Player 2', 'Player 3'];

const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallets = PRIVATE_KEYS.map(key => new ethers.Wallet(key, provider));
const ABI = JSON.parse(fs.readFileSync('./abi.json', 'utf8'));

// Get contract instance
const getContract = (walletIndex) => {
  return new ethers.Contract(CONTRACT_ADDRESS, ABI, wallets[walletIndex]);
};

// Get current game state
async function getGameState() {
  try {
    const contract = getContract(0);
    const state = await contract.getGameState();
    return state;
  } catch (error) {
    console.error('Error getting game state:', error.message);
    return null;
  }
}

// Display game state
async function displayGameState() {
  const state = await getGameState();
  if (!state) return;

  console.log('\n' + '='.repeat(50));
  console.log('📊 GAME STATE');
  console.log('='.repeat(50));
  console.log(`Current Number: ${state.number.toString()}/21`);
  console.log(`Current Turn: ${PLAYER_NAMES[getPlayerIndex(state.turn)]}`);
  console.log(`Game Active: ${state.active ? '✓ Yes' : '✗ No'}`);
  if (state.winnerAddress !== '0x0000000000000000000000000000000000000000') {
    console.log(`🏆 Winner: ${state.winnerAddress}`);
  }
  console.log('='.repeat(50));
}

// Get player index from address
function getPlayerIndex(address) {
  const playerAddresses = [
    process.env.PLAYER_1,
    process.env.PLAYER_2,
    process.env.PLAYER_3
  ];
  return playerAddresses.findIndex(addr => addr.toLowerCase() === address.toLowerCase());
}

// Player calls next number
async function callNextNumber(playerIndex) {
  try {
    const contract = getContract(playerIndex);
    const playerName = PLAYER_NAMES[playerIndex];

    console.log(`\n⏳ ${playerName} is calling callNextNumber()...`);

    const tx = await contract.callNextNumber();
    console.log(`   📝 Tx: ${tx.hash}`);
    console.log(`   ⏱️  Waiting for confirmation...`);

    const receipt = await tx.wait();
    
    const state = await getGameState();
    console.log(`✅ ${playerName} called! Number is now: ${state.number.toString()}`);

    return state;
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    return null;
  }
}

// Reset game
async function resetGame(playerIndex) {
  try {
    const contract = getContract(playerIndex);
    const playerName = PLAYER_NAMES[playerIndex];

    console.log(`\n🔄 ${playerName} is resetting the game...`);

    const tx = await contract.resetGame();
    console.log(`   📝 Tx: ${tx.hash}`);
    console.log(`   ⏱️  Waiting for confirmation...`);

    const receipt = await tx.wait();
    console.log(`✅ Game reset by ${playerName}!`);

    return true;
  } catch (error) {
    console.error(`❌ Error resetting game: ${error.message}`);
    return false;
  }
}

// Auto play game - players take turns until someone wins, then auto-resets
async function autoPlay(numGames = 1, delayMs = 2000) {
  console.log(`\n🎮 Starting Auto-Play Mode`);
  console.log(`   Games to play: ${numGames}`);
  console.log(`   Delay between moves: ${delayMs}ms`);

  for (let game = 1; game <= numGames; game++) {
    console.log(`\n${'#'.repeat(60)}`);
    console.log(`🎯 GAME ${game}/${numGames}`);
    console.log(`${'#'.repeat(60)}`);

    let moveCount = 0;
    let gameWon = false;
    let failedMoves = 0;

    // Keep playing until someone reaches 21
    while (!gameWon && moveCount < 100) {
      const state = await getGameState();
      if (!state) {
        console.log('⚠️  Could not retrieve game state');
        break;
      }

      // If game is not active, someone won - reset it
      if (!state.active) {
        const winnerIndex = getPlayerIndex(state.winnerAddress);
        const winnerName = winnerIndex >= 0 ? PLAYER_NAMES[winnerIndex] : 'Unknown';
        console.log(`\n${'🏆'.repeat(10)}`);
        console.log(`🏆 ${winnerName} WON! Reached 21!`);
        console.log(`${'🏆'.repeat(10)}`);
        
        gameWon = true;

        // Auto-reset the game
        if (game < numGames) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          // Try to reset with Player 1 (they have funds)
          const resetSuccess = await resetGame(0);
          if (resetSuccess) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
        break;
      }

      // Get which player's turn it is
      const playerIndex = getPlayerIndex(state.turn);
      if (playerIndex < 0) {
        console.log('❌ Invalid player turn');
        break;
      }

      // Player makes a move
      const moveState = await callNextNumber(playerIndex);
      
      if (moveState) {
        moveCount++;
        failedMoves = 0; // Reset failure counter on success
        // Display current state
        await displayGameState();
      } else {
        failedMoves++;
        if (failedMoves >= 5) {
          console.log(`\n⚠️  Player ${playerIndex + 1} failed 5 times. Skipping to next player...`);
          // Try next player instead
          const nextPlayerIndex = (playerIndex + 1) % 3;
          console.log(`   Attempting with ${PLAYER_NAMES[nextPlayerIndex]}...`);
          const nextState = await callNextNumber(nextPlayerIndex);
          if (nextState) {
            moveCount++;
            failedMoves = 0;
            await displayGameState();
          } else {
            break;
          }
        }
      }

      // Delay before next move
      if (!gameWon && game < numGames) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    if (moveCount >= 100) {
      console.log('⚠️  Reached move limit (100 moves)');
    }
  }

  console.log(`\n${'*'.repeat(60)}`);
  console.log(`✅ Auto-Play Complete! ${numGames} game(s) finished.`);
  console.log(`${'*'.repeat(60)}\n`);
}

// Main execution
async function main() {
  console.log('🎮 Number Sequence Game - Auto-Play Script');
  console.log(`Contract: ${CONTRACT_ADDRESS}`);
  console.log(`Network: ${RPC_URL}`);

  // Show current state
  await displayGameState();

  // Auto-play 3 complete games with auto-reset
  // Change the parameters as needed:
  // - First parameter: number of games to play
  // - Second parameter: delay in milliseconds between moves
  await autoPlay(60, 1500);
}

main().catch(console.error);

// Export for external use
module.exports = {
  autoPlay,
  callNextNumber,
  resetGame,
  getGameState,
  displayGameState
};
