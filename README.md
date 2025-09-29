# Sol Meme Coin 🚀

A revolutionary Solana meme coin with a unique deflationary mechanism. This token features a fixed supply of 4 million tokens with an automatic burning system that burns 1000 unsold tokens every hour.

## 🔥 Key Features

- **Fixed Supply**: 4,000,000 tokens total (not mintable)
- **Automatic Burning**: 1000 tokens burn every hour for unsold tokens
- **Deflationary**: Natural deflationary pressure through burning mechanism
- **Pump.fun Ready**: Designed for launch on pump.fun platform
- **Solana Native**: Built on Solana blockchain for fast and cheap transactions

## 📊 Tokenomics

| Parameter | Value |
|-----------|-------|
| Total Supply | 4,000,000 tokens |
| Decimals | 6 |
| Burn Rate | 1000 tokens/hour |
| Burn Condition | Only unsold tokens |
| Launch Platform | Pump.fun |

## 🛠️ Technical Details

### Smart Contract Features
- **Initialize**: Deploy the meme coin with 4M total supply
- **Burn Mechanism**: Automatic burning of 1000 tokens per hour
- **Transfer**: Standard token transfer functionality
- **State Management**: Tracks burned amount and last burn time

### Architecture
- Built with Anchor framework
- Uses SPL Token standard
- PDA-based state management
- CPI (Cross-Program Invocation) for token operations

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Rust (latest stable)
- Solana CLI tools
- Anchor framework

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd sol-meme-coin
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env
# Edit .env with your configuration
```

4. Build the program:
```bash
anchor build
```

### Deployment

1. Deploy the meme coin:
```bash
node scripts/deploy.js
```

2. Launch on Pump.fun:
```bash
node scripts/pump-fun-launch.js
```

### Burning Mechanism

The burning mechanism runs automatically every hour. You can also trigger it manually:

```bash
# Burn once
node scripts/burn-tokens.js

# Start automatic burning schedule
node scripts/burn-tokens.js --schedule
```

## 📁 Project Structure

```
sol-meme-coin/
├── programs/
│   └── sol-meme-coin/
│       ├── src/
│       │   └── lib.rs          # Main program logic
│       └── Cargo.toml
├── scripts/
│   ├── deploy.js               # Deployment script
│   ├── burn-tokens.js          # Burning mechanism
│   └── pump-fun-launch.js      # Pump.fun integration
├── metadata.json               # Token metadata
├── Anchor.toml                 # Anchor configuration
├── Cargo.toml                  # Rust dependencies
├── package.json                # Node.js dependencies
└── README.md                   # This file
```

## 🔧 Configuration

### Environment Variables
- `SOLANA_RPC_URL`: Solana RPC endpoint
- `SOLANA_PRIVATE_KEY`: Your wallet private key
- `TOKEN_NAME`: Token name
- `TOKEN_SYMBOL`: Token symbol
- `TOTAL_SUPPLY`: Total token supply
- `BURN_RATE`: Tokens to burn per hour

### Program Configuration
- Program ID: `Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS`
- Decimals: 6
- Total Supply: 4,000,000 tokens
- Burn Rate: 1000 tokens/hour

## 🎯 How It Works

1. **Initialization**: The meme coin is deployed with 4M tokens
2. **Trading**: Users can buy/sell tokens on pump.fun
3. **Burning**: Every hour, 1000 unsold tokens are automatically burned
4. **Deflation**: As tokens burn, the remaining supply becomes more valuable

## 🔒 Security Features

- **Non-mintable**: Total supply is fixed at deployment
- **Authority Control**: Only authorized accounts can trigger burns
- **Time-based**: Burns only occur after sufficient time has passed
- **Supply Check**: Burns only occur if sufficient tokens exist

## 📈 Economic Model

The burning mechanism creates natural deflationary pressure:
- Reduces total supply over time
- Increases scarcity of remaining tokens
- Creates upward price pressure
- Rewards early holders

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

This is a meme coin for educational and entertainment purposes. Cryptocurrency investments carry significant risk. Please do your own research and invest responsibly.

## 📞 Support

For questions or support, please open an issue on GitHub or contact the development team.

---

**Happy Trading! 🚀💎**
