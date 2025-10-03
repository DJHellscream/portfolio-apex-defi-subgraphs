import {
  Address,
  BigDecimal,
  BigInt,
  Bytes,
  dataSource,
  log,
} from "@graphprotocol/graph-ts";
import { TokenCreated as TokenCreatedEvent } from "../generated/BIFKN314FactoryV2/BIFKN314FactoryV2";
import { Swap as SwapEvent } from "../generated/templates/BIFKN314/BIFKN314";
import { BIFKN314 as BIFKN314Template } from "../generated/templates";
import { Token, Candle, Swap, Bundle } from "../generated/schema";
import { concat } from "@graphprotocol/graph-ts/helper-functions";

// Constants for time frames in seconds
const ONE_MINUTE = 60;
const FIVE_MINUTES = 300;
const FIFTEEN_MINUTES = 900;
const ONE_HOUR = 3600;
const FOUR_HOURS = 14400;
const ONE_DAY = 86400;
const ONE_WEEK = 604800;
const ONE_MONTH = 2628000;

const ZERO_BD = BigDecimal.fromString("0");

export function handleTokenCreated(event: TokenCreatedEvent): void {
  const tokenId = event.params.ammAddress.toHexString();
  let token = Token.load(tokenId);

  if (token === null) {
    token = new Token(tokenId);
    token.name = event.params.name;
    token.symbol = event.params.symbol;
    token.save();

    BIFKN314Template.create(event.params.ammAddress);

    log.info("New Factory: Token created: {}", [
      token.id,
      token.name,
      token.symbol,
    ]);
  }
}

export function handleSwap(event: SwapEvent): void {
  const token = Token.load(event.address.toHexString());

  if (token === null) {
    return;
  }

  let tokenAmount: BigInt;
  let nativeAmount: BigInt;
  let transactionType: string;

  if (event.params.amountTokenIn.equals(BigInt.fromI32(0))) {
    // swap native token to token
    tokenAmount = event.params.amountTokenOut;
    nativeAmount = event.params.amountNativeIn;
    transactionType = "Buy";
  } else {
    // swap token to native token
    tokenAmount = event.params.amountTokenIn;
    nativeAmount = event.params.amountNativeOut;
    transactionType = "Sell";
  }

  if (tokenAmount.isZero() || nativeAmount.isZero()) {
    return;
  }

  let network = dataSource.network();

  // Calculate AVAX per token
  const price = nativeAmount.toBigDecimal().div(tokenAmount.toBigDecimal());
  const timestamp = event.block.timestamp.toI32();

  // Load the Bundle entity to get the native price in USD
  const bundle = Bundle.load("1");
  const nativePriceInUSD = bundle !== null ? bundle.nativePrice : ZERO_BD;
  const amountUSDSwapped = nativeAmount.toBigDecimal().times(nativePriceInUSD);
  const tokenPriceInUSD = price.times(nativePriceInUSD);

  // Create transaction entity
  const transactionId = event.transaction.hash.toHexString();
  const swap = new Swap(transactionId);
  swap.sender = event.transaction.from;
  swap.token = token.id;
  swap.timestamp = timestamp;
  swap.blockNumber = event.block.number.toI32();
  swap.index = event.transaction.index.toI32();
  swap.type = transactionType;
  swap.amountTokenSwapped = tokenAmount.toBigDecimal();
  swap.amountNativeSwapped = nativeAmount.toBigDecimal();
  swap.amountUSDSwapped = amountUSDSwapped;
  swap.price = price;
  swap.priceUSD = tokenPriceInUSD;

  log.info("Network: {} - Swap created: {}", [network, swap.id]);

  swap.save();

  const periods: i32[] = [
    ONE_MINUTE,
    FIVE_MINUTES,
    FIFTEEN_MINUTES,
    ONE_HOUR,
    FOUR_HOURS,
    ONE_DAY,
    ONE_WEEK,
    ONE_MONTH,
  ];
  for (let i = 0; i < periods.length; i++) {
    const time_id = timestamp / periods[i];
    const candle_id = concat(
      concat(Bytes.fromI32(time_id), Bytes.fromI32(periods[i])),
      Bytes.fromHexString(token.id)
    ).toHex();
    let candle = Candle.load(candle_id);
    if (candle === null) {
      candle = new Candle(candle_id);
      candle.time = timestamp - (timestamp % periods[i]); // Round to the nearest time period
      candle.period = periods[i];
      candle.token = token.id;
      candle.open = price;
      candle.low = price;
      candle.high = price;
      candle.openUSD = tokenPriceInUSD;
      candle.lowUSD = tokenPriceInUSD;
      candle.highUSD = tokenPriceInUSD;
      candle.tokenTotalAmount = BigInt.fromI32(0);
      candle.nativeTotalAmount = BigInt.fromI32(0);
      candle.usdTotalAmount = ZERO_BD;
    } else {
      if (price < candle.low) {
        candle.low = price;
      }
      if (price > candle.high) {
        candle.high = price;
      }

      if (tokenPriceInUSD < candle.lowUSD) {
        candle.lowUSD = tokenPriceInUSD;
      }
      if (tokenPriceInUSD > candle.highUSD) {
        candle.highUSD = tokenPriceInUSD;
      }
    }

    candle.close = price;
    candle.closeUSD = tokenPriceInUSD;
    candle.lastBlock = event.block.number.toI32();
    candle.tokenTotalAmount = candle.tokenTotalAmount.plus(tokenAmount);
    candle.nativeTotalAmount = candle.nativeTotalAmount.plus(nativeAmount);
    candle.usdTotalAmount = candle.usdTotalAmount.plus(amountUSDSwapped);

    log.info("Network: {} - Candle created: {}", [network, candle.id]);

    candle.save();
  }

  token.save();
}
