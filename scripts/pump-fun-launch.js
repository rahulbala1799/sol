const anchor = require('@coral-xyz/anchor');
const { PublicKey, Keypair, SystemProgram } = require('@solana/web3.js');
const { TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createAssociatedTokenAccount } = require('@solana/spl-token');
require('dotenv').config();

// Pump.fun program ID (this is the actual pump.fun program ID)
const PUMP_FUN_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

async function launchOnPumpFun() {
    // Configure the client
    const provider = anchor.AnchorProvider.env();
    anchor.setProvider(provider);

    const program = anchor.workspace.SolMemeCoin;
    const wallet = provider.wallet;

    console.log('Launching on Pump.fun...');
    console.log('Wallet:', wallet.publicKey.toString());

    try {
        // Load deployment config
        const fs = require('fs');
        const config = JSON.parse(fs.readFileSync('./deployment-config.json', 'utf8'));
        
        const mintAddress = new PublicKey(config.mintAddress);
        const memeCoinStatePDA = new PublicKey(config.memeCoinStatePDA);

        console.log('Mint address:', mintAddress.toString());

        // Create bonding curve PDA for pump.fun
        const [bondingCurvePDA] = PublicKey.findProgramAddressSync(
            [Buffer.from('bonding-curve'), mintAddress.toBuffer()],
            PUMP_FUN_PROGRAM_ID
        );

        console.log('Bonding curve PDA:', bondingCurvePDA.toString());

        // Create associated token account for the bonding curve
        const bondingCurveTokenAccount = await getAssociatedTokenAddress(
            mintAddress,
            bondingCurvePDA,
            true // allowOwnerOffCurve
        );

        console.log('Bonding curve token account:', bondingCurveTokenAccount.toString());

        // Instructions for pump.fun launch
        const instructions = [];

        // 1. Create bonding curve
        instructions.push(
            anchor.web3.SystemProgram.createAccount({
                fromPubkey: wallet.publicKey,
                newAccountPubkey: bondingCurvePDA,
                space: 8 + 32 + 8 + 8 + 1, // Size for bonding curve account
                lamports: await provider.connection.getMinimumBalanceForRentExemption(8 + 32 + 8 + 8 + 1),
                programId: PUMP_FUN_PROGRAM_ID,
            })
        );

        // 2. Initialize bonding curve
        instructions.push(
            new anchor.web3.TransactionInstruction({
                keys: [
                    { pubkey: bondingCurvePDA, isSigner: false, isWritable: true },
                    { pubkey: mintAddress, isSigner: false, isWritable: false },
                    { pubkey: wallet.publicKey, isSigner: true, isWritable: true },
                    { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
                    { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
                ],
                programId: PUMP_FUN_PROGRAM_ID,
                data: Buffer.from([0]), // Initialize bonding curve instruction
            })
        );

        // 3. Create associated token account for bonding curve
        instructions.push(
            await createAssociatedTokenAccount(
                provider.connection,
                wallet,
                mintAddress,
                bondingCurvePDA
            )
        );

        // 4. Transfer initial liquidity to bonding curve
        const initialLiquidity = 2_000_000 * 10**6; // 2M tokens for initial liquidity
        instructions.push(
            new anchor.web3.TransactionInstruction({
                keys: [
                    { pubkey: await getAssociatedTokenAddress(mintAddress, wallet.publicKey), isSigner: false, isWritable: true },
                    { pubkey: bondingCurveTokenAccount, isSigner: false, isWritable: true },
                    { pubkey: wallet.publicKey, isSigner: true, isWritable: false },
                    { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
                ],
                programId: TOKEN_PROGRAM_ID,
                data: Buffer.concat([
                    Buffer.from([3]), // Transfer instruction
                    Buffer.alloc(8),
                    new anchor.BN(initialLiquidity).toArrayLike(Buffer, 'le', 8),
                ]),
            })
        );

        // Send transaction
        const transaction = new anchor.web3.Transaction();
        instructions.forEach(instruction => transaction.add(instruction));

        const signature = await provider.sendAndConfirm(transaction);
        console.log('Pump.fun launch transaction signature:', signature);
        console.log('Successfully launched on Pump.fun!');
        console.log('Bonding curve address:', bondingCurvePDA.toString());
        console.log('Initial liquidity:', initialLiquidity / 10**6, 'tokens');

        // Update config with pump.fun details
        config.pumpFunBondingCurve = bondingCurvePDA.toString();
        config.initialLiquidity = initialLiquidity;
        config.launchTransaction = signature;
        
        fs.writeFileSync('./deployment-config.json', JSON.stringify(config, null, 2));
        console.log('Updated deployment config with Pump.fun details');

    } catch (error) {
        console.error('Error launching on Pump.fun:', error);
    }
}

launchOnPumpFun().catch(console.error);
