#!/usr/bin/env node
const readline = require('readline');
const { autoPlay, callNextNumber, resetGame, getGameState, displayGameState } = require('./autoPlay');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function prompt(question) {
  return new Promise(resolve => {
    rl.question(question, resolve);
  });
}

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('🎮 Number Sequence Game - Interactive Menu');
  console.log('='.repeat(60) + '\n');

  let running = true;

  while (running) {
    console.log('\nOptions:');
    console.log('  1. Check current game state');
    console.log('  2. Player 1 makes a move');
    console.log('  3. Player 2 makes a move');
    console.log('  4. Player 3 makes a move');
    console.log('  5. Reset game');
    console.log('  6. Auto-play 1 game');
    console.log('  7. Auto-play 3 games');
    console.log('  8. Auto-play 5 games');
    console.log('  9. Exit\n');

    const choice = await prompt('Enter your choice (1-9): ');

    switch (choice.trim()) {
      case '1':
        console.log('\n📊 Fetching game state...');
        await displayGameState();
        break;

      case '2':
      case '3':
      case '4':
        const playerIndex = parseInt(choice) - 2;
        console.log(`\n⏳ Player ${playerIndex + 1} making a move...`);
        await callNextNumber(playerIndex);
        await displayGameState();
        break;

      case '5':
        console.log('\n🔄 Resetting game...');
        await resetGame(0);
        await displayGameState();
        break;

      case '6':
        console.log('\n🎮 Auto-playing 1 game...');
        await autoPlay(1, 1500);
        break;

      case '7':
        console.log('\n🎮 Auto-playing 3 games...');
        await autoPlay(3, 1500);
        break;

      case '8':
        console.log('\n🎮 Auto-playing 5 games...');
        await autoPlay(5, 1500);
        break;

      case '9':
        console.log('\n👋 Goodbye!');
        running = false;
        break;

      default:
        console.log('\n❌ Invalid choice. Please enter 1-9.');
    }
  }

  rl.close();
}

main().catch(console.error);
