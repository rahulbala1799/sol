const anchor = require('@coral-xyz/anchor');
const { PublicKey, Keypair, SystemProgram } = require('@solana/web3.js');
const { TOKEN_PROGRAM_ID, createMint, createAccount, mintTo } = require('@solana/spl-token');
require('dotenv').config();

async function deployMemeCoin() {
    // Configure the client to use the local cluster
    const provider = anchor.AnchorProvider.env();
    anchor.setProvider(provider);

    const program = anchor.workspace.SolMemeCoin;
    const wallet = provider.wallet;

    console.log('Deploying Sol Meme Coin...');
    console.log('Wallet:', wallet.publicKey.toString());

    try {
        // Create mint keypair
        const mintKeypair = Keypair.generate();
        console.log('Mint Keypair:', mintKeypair.publicKey.toString());

        // Create meme coin state PDA
        const [memeCoinStatePDA] = PublicKey.findProgramAddressSync(
            [Buffer.from('meme_coin_state')],
            program.programId
        );

        console.log('Meme Coin State PDA:', memeCoinStatePDA.toString());

        // Initialize the meme coin
        const tx = await program.methods
            .initializeMemeCoin(
                "Sol Meme Coin",
                "SOLMEME", 
                "https://raw.githubusercontent.com/your-repo/sol-meme-coin/main/metadata.json"
            )
            .accounts({
                memeCoinState: memeCoinStatePDA,
                mint: mintKeypair.publicKey,
                authority: wallet.publicKey,
                tokenProgram: TOKEN_PROGRAM_ID,
                systemProgram: SystemProgram.programId,
                rent: anchor.web3.SYSVAR_RENT_PUBKEY,
            })
            .signers([mintKeypair])
            .rpc();

        console.log('Transaction signature:', tx);
        console.log('Meme coin deployed successfully!');
        console.log('Mint address:', mintKeypair.publicKey.toString());
        console.log('Total supply: 4,000,000 tokens');
        console.log('Burn rate: 1000 tokens per hour');

        // Save the mint address to a file for later use
        const fs = require('fs');
        const config = {
            mintAddress: mintKeypair.publicKey.toString(),
            memeCoinStatePDA: memeCoinStatePDA.toString(),
            programId: program.programId.toString(),
            transactionSignature: tx
        };
        
        fs.writeFileSync('./deployment-config.json', JSON.stringify(config, null, 2));
        console.log('Deployment config saved to deployment-config.json');

    } catch (error) {
        console.error('Error deploying meme coin:', error);
    }
}

deployMemeCoin().catch(console.error);
