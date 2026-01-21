# Number Sequence Game - Interaction Script

This script enables interaction with the `NumberSequenceGame` smart contract using three different private keys.

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure `.env`

Update `.env` with your values:

```env
PLAYER_1=0x3de60C3032c909343634Fa6A2521E25C3cF51115
PLAYER_2=0xA1AD740Ee1B9D99173864B484F2c050EDcab0C38
PLAYER_3=0x464adA0b210d3f2239F23B91CD4e5e8dB1f28c8F
BASE_RPC_URL=https://sepolia.base.org

# Private keys (KEEP SECURE - do not commit!)
PRIVATE_KEY_1=your_private_key_1_here
PRIVATE_KEY_2=your_private_key_2_here
PRIVATE_KEY_3=your_private_key_3_here

# Contract address after deployment
CONTRACT_ADDRESS=0x... (deployed contract address here)
```

⚠️ **Never commit `.env` file with real private keys to version control!**

## Available Functions

### 1. Get Game State
```javascript
await getGameState();
```
Displays: current number, whose turn it is, winner, and game active status.

### 2. Player Calls Next Number
```javascript
await callNextNumber(playerIndex);
// playerIndex: 0 = Player 1, 1 = Player 2, 2 = Player 3
```

### 3. Reset Game
```javascript
await resetGame(playerIndex);
// Only works when game is inactive
```

### 4. Play Full Game
```javascript
await playGame(rounds);
// Automated game where players take turns until someone wins
```

### 5. Show Wallet Balances
```javascript
await showBalances();
// Displays ETH balance for each wallet
```

## Usage Examples

Edit `script.js` and uncomment the desired function in the `main()` function:

### Example 1: Check Game State
```javascript
async function main() {
  await getGameState();
}
```

### Example 2: Player 1 Calls Next Number
```javascript
async function main() {
  await callNextNumber(0); // Player 1
}
```

### Example 3: Play Automated Game
```javascript
async function main() {
  await playGame(25); // Run for up to 25 rounds
}
```

## Running the Script

```bash
npm start
```

Or directly:
```bash
node script.js
```

## Game Flow

1. **Deploy Contract**: Deploy with 3 player wallet addresses
2. **Players Take Turns**: Each player calls `callNextNumber()` in sequence
3. **Winning Condition**: The player who reaches 21 wins
4. **Reset**: Any player can reset the game when it's not active

## Important Notes

- Players must take turns in order: Player 1 → Player 2 → Player 3 → Player 1...
- Only registered players can call functions
- Transactions require gas 
- Keep private keys secure and never expose them
