const anchor = require('@coral-xyz/anchor');
const { PublicKey } = require('@solana/web3.js');
const { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } = require('@solana/spl-token');
require('dotenv').config();

async function burnUnsoldTokens() {
    // Configure the client
    const provider = anchor.AnchorProvider.env();
    anchor.setProvider(provider);

    const program = anchor.workspace.SolMemeCoin;
    const wallet = provider.wallet;

    console.log('Burning unsold tokens...');
    console.log('Wallet:', wallet.publicKey.toString());

    try {
        // Load deployment config
        const fs = require('fs');
        const config = JSON.parse(fs.readFileSync('./deployment-config.json', 'utf8'));
        
        const mintAddress = new PublicKey(config.mintAddress);
        const memeCoinStatePDA = new PublicKey(config.memeCoinStatePDA);

        console.log('Mint address:', mintAddress.toString());
        console.log('Meme coin state PDA:', memeCoinStatePDA.toString());

        // Get associated token account
        const tokenAccount = await getAssociatedTokenAddress(
            mintAddress,
            wallet.publicKey
        );

        console.log('Token account:', tokenAccount.toString());

        // Call burn_unsold_tokens instruction
        const tx = await program.methods
            .burnUnsoldTokens()
            .accounts({
                memeCoinState: memeCoinStatePDA,
                mint: mintAddress,
                tokenAccount: tokenAccount,
                authority: wallet.publicKey,
                tokenProgram: TOKEN_PROGRAM_ID,
            })
            .rpc();

        console.log('Burn transaction signature:', tx);
        console.log('Tokens burned successfully!');

        // Fetch updated state
        const memeCoinState = await program.account.memeCoinState.fetch(memeCoinStatePDA);
        console.log('Total burned amount:', memeCoinState.burnedAmount.toString());
        console.log('Last burn time:', new Date(memeCoinState.lastBurnTime * 1000).toISOString());

    } catch (error) {
        console.error('Error burning tokens:', error);
    }
}

// Function to run burning every hour
async function startBurningSchedule() {
    console.log('Starting automatic burning schedule...');
    console.log('Tokens will be burned every hour (1000 tokens per burn)');
    
    // Run immediately
    await burnUnsoldTokens();
    
    // Schedule for every hour (3600000 ms)
    setInterval(async () => {
        console.log('\n--- Hourly burn cycle ---');
        await burnUnsoldTokens();
    }, 3600000);
}

// Check if we should run the schedule or just burn once
const args = process.argv.slice(2);
if (args.includes('--schedule')) {
    startBurningSchedule().catch(console.error);
} else {
    burnUnsoldTokens().catch(console.error);
}
