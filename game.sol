// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract NumberSequenceGame {
    address public player1;
    address public player2;
    address public player3;
    
    uint256 public currentNumber;
    address public currentTurn;
    address public winner;
    bool public gameActive;
    
    uint256 public constant WINNING_NUMBER = 21;
    
    mapping(address => bool) public isPlayer;
    
    event NumberCalled(address indexed player, uint256 number);
    event GameWon(address indexed winner, uint256 finalNumber);
    event GameReset();
    
    constructor(address _player1, address _player2, address _player3) {
        require(_player1 != address(0) && _player2 != address(0) && _player3 != address(0), "Invalid addresses");
        require(_player1 != _player2 && _player2 != _player3 && _player1 != _player3, "Players must be unique");
        
        player1 = _player1;
        player2 = _player2;
        player3 = _player3;
        
        isPlayer[player1] = true;
        isPlayer[player2] = true;
        isPlayer[player3] = true;
        
        currentNumber = 0;
        currentTurn = player1;
        gameActive = true;
    }
    
    function callNextNumber() external {
        require(gameActive, "Game is not active");
        require(isPlayer[msg.sender], "You are not a player");
        require(msg.sender == currentTurn, "Not your turn");
        require(currentNumber < WINNING_NUMBER, "Game already ended");
        
        currentNumber++;
        
        emit NumberCalled(msg.sender, currentNumber);
        
        if (currentNumber == WINNING_NUMBER) {
            winner = msg.sender;
            gameActive = false;
            emit GameWon(msg.sender, currentNumber);
        } else {
            _nextTurn();
        }
    }
    
    function _nextTurn() private {
        if (currentTurn == player1) {
            currentTurn = player2;
        } else if (currentTurn == player2) {
            currentTurn = player3;
        } else {
            currentTurn = player1;
        }
    }
    
    function resetGame() external {
        require(isPlayer[msg.sender], "You are not a player");
        require(!gameActive, "Game is still active");
        
        currentNumber = 0;
        currentTurn = player1;
        winner = address(0);
        gameActive = true;
        
        emit GameReset();
    }
    
    function getGameState() external view returns (
        uint256 number,
        address turn,
        address winnerAddress,
        bool active
    ) {
        return (currentNumber, currentTurn, winner, gameActive);
    }
}