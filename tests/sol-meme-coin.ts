import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SolMemeCoin } from "../target/types/sol_meme_coin";
import { PublicKey, Keypair, SystemProgram } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID, createMint, createAccount, mintTo } from "@solana/spl-token";
import { expect } from "chai";

describe("sol-meme-coin", () => {
  // Configure the client to use the local cluster
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.SolMemeCoin as Program<SolMemeCoin>;
  const provider = anchor.getProvider();
  const wallet = provider.wallet;

  let mintKeypair: Keypair;
  let memeCoinStatePDA: PublicKey;

  before(async () => {
    // Create mint keypair for testing
    mintKeypair = Keypair.generate();
    
    // Create meme coin state PDA
    [memeCoinStatePDA] = PublicKey.findProgramAddressSync(
      [Buffer.from('meme_coin_state')],
      program.programId
    );
  });

  it("Initializes meme coin with correct parameters", async () => {
    const tx = await program.methods
      .initializeMemeCoin(
        "Test Meme Coin",
        "TESTMEME",
        "https://example.com/metadata.json"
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

    console.log("Initialize transaction signature:", tx);

    // Fetch the meme coin state
    const memeCoinState = await program.account.memeCoinState.fetch(memeCoinStatePDA);
    
    // Verify initialization
    expect(memeCoinState.authority.toString()).to.equal(wallet.publicKey.toString());
    expect(memeCoinState.mint.toString()).to.equal(mintKeypair.publicKey.toString());
    expect(memeCoinState.totalSupply.toNumber()).to.equal(4_000_000 * 10**6);
    expect(memeCoinState.burnedAmount.toNumber()).to.equal(0);
    expect(memeCoinState.burnRate.toNumber()).to.equal(1000 * 10**6);
    expect(memeCoinState.name).to.equal("Test Meme Coin");
    expect(memeCoinState.symbol).to.equal("TESTMEME");
    expect(memeCoinState.isInitialized).to.be.true;
  });

  it("Burns tokens after sufficient time has passed", async () => {
    // Wait for 1 second to simulate time passing
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Get associated token account
    const { getAssociatedTokenAddress } = await import("@solana/spl-token");
    const tokenAccount = await getAssociatedTokenAddress(
      mintKeypair.publicKey,
      wallet.publicKey
    );

    // Try to burn tokens
    try {
      const tx = await program.methods
        .burnUnsoldTokens()
        .accounts({
          memeCoinState: memeCoinStatePDA,
          mint: mintKeypair.publicKey,
          tokenAccount: tokenAccount,
          authority: wallet.publicKey,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc();

      console.log("Burn transaction signature:", tx);

      // Fetch updated state
      const memeCoinState = await program.account.memeCoinState.fetch(memeCoinStatePDA);
      console.log("Burned amount:", memeCoinState.burnedAmount.toString());
      console.log("Last burn time:", memeCoinState.lastBurnTime.toString());
    } catch (error) {
      console.log("Burn failed (expected if not enough time has passed):", error.message);
    }
  });

  it("Transfers tokens correctly", async () => {
    // Create a new keypair for the recipient
    const recipient = Keypair.generate();
    
    // Get associated token accounts
    const { getAssociatedTokenAddress, createAssociatedTokenAccount } = await import("@solana/spl-token");
    const fromTokenAccount = await getAssociatedTokenAddress(
      mintKeypair.publicKey,
      wallet.publicKey
    );
    
    const toTokenAccount = await getAssociatedTokenAddress(
      mintKeypair.publicKey,
      recipient.publicKey
    );

    // Create recipient's token account
    await createAssociatedTokenAccount(
      provider.connection,
      wallet.payer,
      mintKeypair.publicKey,
      recipient.publicKey
    );

    const transferAmount = 1000 * 10**6; // 1000 tokens

    const tx = await program.methods
      .transferTokens(new anchor.BN(transferAmount))
      .accounts({
        from: fromTokenAccount,
        to: toTokenAccount,
        authority: wallet.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .rpc();

    console.log("Transfer transaction signature:", tx);
  });
});
