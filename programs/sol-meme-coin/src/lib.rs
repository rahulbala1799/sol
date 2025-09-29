use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer, Burn};

declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

#[program]
pub mod sol_meme_coin {
    use super::*;

    // Initialize the meme coin with 4M total supply
    pub fn initialize_meme_coin(
        ctx: Context<InitializeMemeCoin>,
        name: String,
        symbol: String,
        uri: String,
    ) -> Result<()> {
        let meme_coin_state = &mut ctx.accounts.meme_coin_state;
        meme_coin_state.authority = ctx.accounts.authority.key();
        meme_coin_state.mint = ctx.accounts.mint.key();
        meme_coin_state.total_supply = 4_000_000 * 10u64.pow(6); // 4M tokens with 6 decimals
        meme_coin_state.burned_amount = 0;
        meme_coin_state.last_burn_time = Clock::get()?.unix_timestamp;
        meme_coin_state.burn_rate = 1000 * 10u64.pow(6); // 1000 tokens per hour
        meme_coin_state.name = name;
        meme_coin_state.symbol = symbol;
        meme_coin_state.uri = uri;
        meme_coin_state.is_initialized = true;

        msg!("Meme coin initialized with 4M total supply");
        Ok(())
    }

    // Burn unsold tokens (1000 tokens per hour)
    pub fn burn_unsold_tokens(ctx: Context<BurnUnsoldTokens>) -> Result<()> {
        let meme_coin_state = &mut ctx.accounts.meme_coin_state;
        let current_time = Clock::get()?.unix_timestamp;
        
        // Check if an hour has passed since last burn
        if current_time - meme_coin_state.last_burn_time >= 3600 {
            let burn_amount = meme_coin_state.burn_rate;
            
            // Check if there are enough tokens to burn
            let mint_info = &ctx.accounts.mint;
            let current_supply = mint_info.supply;
            
            if current_supply >= burn_amount {
                // Create burn instruction
                let burn_instruction = Burn {
                    mint: ctx.accounts.mint.to_account_info(),
                    from: ctx.accounts.token_account.to_account_info(),
                    authority: ctx.accounts.authority.to_account_info(),
                };

                let cpi_program = ctx.accounts.token_program.to_account_info();
                let cpi_accounts = Burn {
                    mint: ctx.accounts.mint.to_account_info(),
                    from: ctx.accounts.token_account.to_account_info(),
                    authority: ctx.accounts.authority.to_account_info(),
                };

                let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
                token::burn(cpi_ctx, burn_amount)?;

                // Update state
                meme_coin_state.burned_amount += burn_amount;
                meme_coin_state.last_burn_time = current_time;

                msg!("Burned {} tokens. Total burned: {}", burn_amount, meme_coin_state.burned_amount);
            } else {
                msg!("Not enough tokens to burn. Current supply: {}", current_supply);
            }
        } else {
            msg!("Not enough time has passed since last burn");
        }

        Ok(())
    }

    // Transfer tokens (for trading)
    pub fn transfer_tokens(
        ctx: Context<TransferTokens>,
        amount: u64,
    ) -> Result<()> {
        let transfer_instruction = Transfer {
            from: ctx.accounts.from.to_account_info(),
            to: ctx.accounts.to.to_account_info(),
            authority: ctx.accounts.authority.to_account_info(),
        };

        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_accounts = Transfer {
            from: ctx.accounts.from.to_account_info(),
            to: ctx.accounts.to.to_account_info(),
            authority: ctx.accounts.authority.to_account_info(),
        };

        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        token::transfer(cpi_ctx, amount)?;

        msg!("Transferred {} tokens", amount);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeMemeCoin<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + MemeCoinState::INIT_SPACE,
        seeds = [b"meme_coin_state"],
        bump
    )]
    pub meme_coin_state: Account<'info, MemeCoinState>,
    
    #[account(
        init,
        payer = authority,
        mint::decimals = 6,
        mint::authority = authority,
        mint::freeze_authority = authority,
    )]
    pub mint: Account<'info, token::Mint>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct BurnUnsoldTokens<'info> {
    #[account(
        mut,
        seeds = [b"meme_coin_state"],
        bump
    )]
    pub meme_coin_state: Account<'info, MemeCoinState>,
    
    #[account(mut)]
    pub mint: Account<'info, token::Mint>,
    
    #[account(
        mut,
        associated_token::mint = mint,
        associated_token::authority = authority,
    )]
    pub token_account: Account<'info, TokenAccount>,
    
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct TransferTokens<'info> {
    #[account(mut)]
    pub from: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub to: Account<'info, TokenAccount>,
    
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[account]
#[derive(InitSpace)]
pub struct MemeCoinState {
    pub authority: Pubkey,
    pub mint: Pubkey,
    pub total_supply: u64,
    pub burned_amount: u64,
    pub last_burn_time: i64,
    pub burn_rate: u64,
    pub name: String,
    pub symbol: String,
    pub uri: String,
    pub is_initialized: bool,
}
