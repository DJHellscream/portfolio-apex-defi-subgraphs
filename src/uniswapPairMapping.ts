import { BigInt, BigDecimal, dataSource, log } from "@graphprotocol/graph-ts";
import { Sync } from "../generated/UniswapPair/UniswapPair";
import { Bundle } from "../generated/schema";

const ZERO_BD = BigDecimal.fromString("0");

export function handleSync(event: Sync): void {
  // Load or create the Bundle entity
  let bundle = Bundle.load("1");
  if (bundle === null) {
    bundle = new Bundle("1");
    bundle.nativePrice = ZERO_BD;
  }

  // Determine the network
  let network = dataSource.network();

  // Calculate the native token price in USD based on the network
  let reserve0: BigDecimal;
  let reserve1: BigDecimal;
  let nativePrice: BigDecimal;

  if (network == "mainnet") {
    // On mainnet, USDC is reserve0 and ETH is reserve1
    reserve0 = event.params.reserve0
      .toBigDecimal()
      .div(BigDecimal.fromString("1000000")); // USDC
    reserve1 = event.params.reserve1
      .toBigDecimal()
      .div(BigDecimal.fromString("1000000000000000000")); // Native token (ETH)

    nativePrice = reserve1.equals(ZERO_BD) ? ZERO_BD : reserve0.div(reserve1);
  } else {
    // On other networks, assume the reverse (ETH is reserve0, USDC is reserve1)
    reserve0 = event.params.reserve0
      .toBigDecimal()
      .div(BigDecimal.fromString("1000000000000000000")); // Native token (ETH)
    reserve1 = event.params.reserve1
      .toBigDecimal()
      .div(BigDecimal.fromString("1000000")); // USDC

    nativePrice = reserve0.equals(ZERO_BD) ? ZERO_BD : reserve1.div(reserve0);
  }

  // Log the native price
  log.info("Network: {} - Native price: {}", [network, nativePrice.toString()]);

  // Save the native price to the bundle
  bundle.nativePrice = nativePrice;
  bundle.save();
}
