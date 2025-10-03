import { newMockEvent } from "matchstick-as"
import { ethereum, BigInt, Address } from "@graphprotocol/graph-ts"
import {
  DeploymentFeeSet,
  FeeDistributed,
  FeeDistributionThresholdSet,
  FeeRateSet,
  FeeToSet,
  FeeToSetterSet,
  OwnershipTransferred,
  TokenCreated
} from "../generated/BIFKN314Factory/BIFKN314Factory"

export function createDeploymentFeeSetEvent(
  deploymentFee: BigInt
): DeploymentFeeSet {
  let deploymentFeeSetEvent = changetype<DeploymentFeeSet>(newMockEvent())

  deploymentFeeSetEvent.parameters = new Array()

  deploymentFeeSetEvent.parameters.push(
    new ethereum.EventParam(
      "deploymentFee",
      ethereum.Value.fromUnsignedBigInt(deploymentFee)
    )
  )

  return deploymentFeeSetEvent
}

export function createFeeDistributedEvent(
  feeTo: Address,
  nativeAmount: BigInt
): FeeDistributed {
  let feeDistributedEvent = changetype<FeeDistributed>(newMockEvent())

  feeDistributedEvent.parameters = new Array()

  feeDistributedEvent.parameters.push(
    new ethereum.EventParam("feeTo", ethereum.Value.fromAddress(feeTo))
  )
  feeDistributedEvent.parameters.push(
    new ethereum.EventParam(
      "nativeAmount",
      ethereum.Value.fromUnsignedBigInt(nativeAmount)
    )
  )

  return feeDistributedEvent
}

export function createFeeDistributionThresholdSetEvent(
  feeDistributionThreshold: BigInt
): FeeDistributionThresholdSet {
  let feeDistributionThresholdSetEvent =
    changetype<FeeDistributionThresholdSet>(newMockEvent())

  feeDistributionThresholdSetEvent.parameters = new Array()

  feeDistributionThresholdSetEvent.parameters.push(
    new ethereum.EventParam(
      "feeDistributionThreshold",
      ethereum.Value.fromUnsignedBigInt(feeDistributionThreshold)
    )
  )

  return feeDistributionThresholdSetEvent
}

export function createFeeRateSetEvent(feeRate: BigInt): FeeRateSet {
  let feeRateSetEvent = changetype<FeeRateSet>(newMockEvent())

  feeRateSetEvent.parameters = new Array()

  feeRateSetEvent.parameters.push(
    new ethereum.EventParam(
      "feeRate",
      ethereum.Value.fromUnsignedBigInt(feeRate)
    )
  )

  return feeRateSetEvent
}

export function createFeeToSetEvent(feeTo: Address): FeeToSet {
  let feeToSetEvent = changetype<FeeToSet>(newMockEvent())

  feeToSetEvent.parameters = new Array()

  feeToSetEvent.parameters.push(
    new ethereum.EventParam("feeTo", ethereum.Value.fromAddress(feeTo))
  )

  return feeToSetEvent
}

export function createFeeToSetterSetEvent(
  feeToSetter: Address
): FeeToSetterSet {
  let feeToSetterSetEvent = changetype<FeeToSetterSet>(newMockEvent())

  feeToSetterSetEvent.parameters = new Array()

  feeToSetterSetEvent.parameters.push(
    new ethereum.EventParam(
      "feeToSetter",
      ethereum.Value.fromAddress(feeToSetter)
    )
  )

  return feeToSetterSetEvent
}

export function createOwnershipTransferredEvent(
  previousOwner: Address,
  newOwner: Address
): OwnershipTransferred {
  let ownershipTransferredEvent = changetype<OwnershipTransferred>(
    newMockEvent()
  )

  ownershipTransferredEvent.parameters = new Array()

  ownershipTransferredEvent.parameters.push(
    new ethereum.EventParam(
      "previousOwner",
      ethereum.Value.fromAddress(previousOwner)
    )
  )
  ownershipTransferredEvent.parameters.push(
    new ethereum.EventParam("newOwner", ethereum.Value.fromAddress(newOwner))
  )

  return ownershipTransferredEvent
}

export function createTokenCreatedEvent(
  deployer: Address,
  name: string,
  symbol: string,
  ammAddress: Address,
  lpAddress: Address,
  allAMMLength: BigInt
): TokenCreated {
  let tokenCreatedEvent = changetype<TokenCreated>(newMockEvent())

  tokenCreatedEvent.parameters = new Array()

  tokenCreatedEvent.parameters.push(
    new ethereum.EventParam("deployer", ethereum.Value.fromAddress(deployer))
  )
  tokenCreatedEvent.parameters.push(
    new ethereum.EventParam("name", ethereum.Value.fromString(name))
  )
  tokenCreatedEvent.parameters.push(
    new ethereum.EventParam("symbol", ethereum.Value.fromString(symbol))
  )
  tokenCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "ammAddress",
      ethereum.Value.fromAddress(ammAddress)
    )
  )
  tokenCreatedEvent.parameters.push(
    new ethereum.EventParam("lpAddress", ethereum.Value.fromAddress(lpAddress))
  )
  tokenCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "allAMMLength",
      ethereum.Value.fromUnsignedBigInt(allAMMLength)
    )
  )

  return tokenCreatedEvent
}
