// src/old-factory.ts
import { TokenCreated as OldTokenCreatedEvent } from "../generated/BIFKN314Factory_OLD/BIFKN314Factory_OLD";
import { TokenCreated as OldTokenCreatedEvent2 } from "../generated/BIFKN314Factory_OLD_2/BIFKN314Factory_OLD_2";
import { BIFKN314 as BIFKN314Template } from "../generated/templates";
import { Token } from "../generated/schema";
import { Address, log } from "@graphprotocol/graph-ts";

// Handler for TokenCreated event from BIFKN314Factory_OLD
export function handleTokenCreatedFromOldFactory(
  event: OldTokenCreatedEvent
): void {
  processTokenCreatedEvent(
    event.params.ammAddress,
    event.params.name,
    event.params.symbol
  );
}

// Handler for TokenCreated event from BIFKN314Factory_OLD_2
export function handleTokenCreatedFromOldFactory2(
  event: OldTokenCreatedEvent2
): void {
  processTokenCreatedEvent(
    event.params.ammAddress,
    event.params.name,
    event.params.symbol
  );
}

// Helper function to process token creation events
function processTokenCreatedEvent(
  ammAddress: Address,
  name: string,
  symbol: string
): void {
  const tokenId = ammAddress.toHexString();
  let token = Token.load(tokenId);

  if (token === null) {
    token = new Token(tokenId);
    token.name = name;
    token.symbol = symbol;
    token.save();

    BIFKN314Template.create(ammAddress);

    log.info("Token created: {} - {}", [token.id, token.name, token.symbol]);

    // Optionally, emit an internal event for the new factory if needed
    handleTokenCreatedInternal(ammAddress, name, symbol);
  }
}

// Internal handler to mimic the new factory's token created event
function handleTokenCreatedInternal(
  ammAddress: Address,
  name: string,
  symbol: string
): void {
  const tokenId = ammAddress.toHexString();
  let token = Token.load(tokenId);

  if (token === null) {
    token = new Token(tokenId);
    token.name = name;
    token.symbol = symbol;
    token.save();

    BIFKN314Template.create(ammAddress);

    log.info("Internal: Token created: {}", [
      token.id,
      token.name,
      token.symbol,
    ]);
  }
}
