// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title ZeroHumanEVMVerifier v7.0 (Formally Verified Replay, Cross-Deployment & Sybil Guards)
/// @author Nallana Jagannath Bharadwaj (Formal invariants proven in Lean 4 by Shailesh Nair: https://github.com)
/// @notice Off-chain NIST ML-DSA-65 edge verification -> compact EVM receipt (~3,000 gas ecrecover precompile; ~28,500 total gas with SSTORE guards).
contract ZeroHumanEVMVerifier {
    address public immutable edgeAttestor;
    mapping(bytes32 => bool) public usedNullifiers;
    mapping(bytes32 => bool) public usedDeviceDomainEpochs;

    event HumanAttested(address indexed smartAccount, bytes32 indexed nullifier, bytes32 indexed domainId, uint256 epoch, uint256 expiry);

    constructor(address _edgeAttestor) {
        require(_edgeAttestor != address(0), "Invalid attestor");
        edgeAttestor = _edgeAttestor;
    }

    /// @notice Enforces C4 (address(this) cross-deployment lock), N2 (Sybil device-domain bound), and C5 (epoch-based renewal after expiry)
    function verifyReceipt(
        bytes32 nullifier,
        bytes32 deviceKeyHash,
        bytes32 domainId,
        uint256 epoch,
        uint256 expiry,
        uint8 v,
        bytes32 r,
        bytes32 s
    ) external returns (bool) {
        require(block.timestamp <= expiry, "Receipt expired");
        require(!usedNullifiers[nullifier], "Replay detected");

        bytes32 deviceDomainEpochKey = keccak256(abi.encodePacked(deviceKeyHash, domainId, epoch));
        require(!usedDeviceDomainEpochs[deviceDomainEpochKey], "Device already attested for this domain and epoch");

        bytes32 digest = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                keccak256(abi.encodePacked(address(this), block.chainid, msg.sender, nullifier, deviceDomainEpochKey, expiry))
            )
        );

        require(ecrecover(digest, v, r, s) == edgeAttestor, "Invalid Edge Attestor Signature");

        usedNullifiers[nullifier] = true;
        usedDeviceDomainEpochs[deviceDomainEpochKey] = true;
        emit HumanAttested(msg.sender, nullifier, domainId, epoch, expiry);
        return true;
    }
}
