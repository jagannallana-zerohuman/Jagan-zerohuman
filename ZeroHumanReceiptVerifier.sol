// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title ZeroHumanReceiptVerifier v2.0 (Military-Grade Hardened)
/// @notice EIP-712, Anti-Malleability, Anti-Replay & Front-Run Protected
contract ZeroHumanReceiptVerifier {
    address public owner;
    address public pendingOwner;
    address public trustedAttestor;

    bytes32 public immutable DOMAIN_SEPARATOR;
    bytes32 public constant RECEIPT_TYPEHASH = keccak256(
        "VerifyReceipt(bytes32 receiptHash,bytes32 nullifierHash,uint256 deadline)"
    );
    uint256 private constant SECP256K1_N_DIV_2 =
        0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0;

    struct Receipt {
        bytes32 receiptHash;
        bytes32 nullifierHash;
        uint256 timestamp;
        bool valid;
    }

    mapping(bytes32 => Receipt) public verifiedReceipts;
    mapping(bytes32 => bool) public usedNullifiers;

    event ReceiptVerified(
        bytes32 indexed receiptHash,
        bytes32 indexed nullifierHash,
        address indexed submitter,
        uint256 timestamp
    );
    event AttestorUpdated(address indexed oldAttestor, address indexed newAttestor);
    event OwnershipTransferStarted(address indexed previousOwner, address indexed newOwner);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    constructor(address _attestor) {
        require(_attestor != address(0), "Invalid attestor");
        owner = msg.sender;
        trustedAttestor = _attestor;
        DOMAIN_SEPARATOR = keccak256(
            abi.encode(
                keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
                keccak256(bytes("ZeroHumanReceiptVerifier")),
                keccak256(bytes("2.0")),
                block.chainid,
                address(this)
            )
        );
    }

    function verifyAndCommit(
        bytes32 receiptHash,
        bytes32 nullifierHash,
        uint256 deadline,
        bytes calldata signature
    ) external returns (bool) {
        require(block.timestamp <= deadline, "Signature expired");
        require(!usedNullifiers[nullifierHash], "Nullifier already used");
        require(!verifiedReceipts[receiptHash].valid, "Receipt already exists");

        bytes32 structHash = keccak256(
            abi.encode(RECEIPT_TYPEHASH, receiptHash, nullifierHash, deadline)
        );
        bytes32 digest = keccak256(
            abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR, structHash)
        );

        address signer = recoverSigner(digest, signature);
        require(signer != address(0) && signer == trustedAttestor, "Invalid attestor signature");

        usedNullifiers[nullifierHash] = true;
        verifiedReceipts[receiptHash] = Receipt({
            receiptHash: receiptHash,
            nullifierHash: nullifierHash,
            timestamp: block.timestamp,
            valid: true
        });

        emit ReceiptVerified(receiptHash, nullifierHash, msg.sender, block.timestamp);
        return true;
    }
    function recoverSigner(bytes32 _digest, bytes calldata _signature)
        internal
        pure
        returns (address)
    {
        require(_signature.length == 65, "Invalid signature length");
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := calldataload(_signature.offset)
            s := calldataload(add(_signature.offset, 32))
            v := byte(0, calldataload(add(_signature.offset, 64)))
        }
        require(uint256(s) <= SECP256K1_N_DIV_2, "Signature s-value malleable");
        if (v < 27) v += 27;
        require(v == 27 || v == 28, "Invalid v value");

        address recovered = ecrecover(_digest, v, r, s);
        require(recovered != address(0), "Invalid zero-address signer");
        return recovered;
    }

    function updateAttestor(address _newAttestor) external {
        require(msg.sender == owner, "Only owner");
        require(_newAttestor != address(0), "Zero address not allowed");
        emit AttestorUpdated(trustedAttestor, _newAttestor);
        trustedAttestor = _newAttestor;
    }

    function transferOwnership(address _newOwner) external {
        require(msg.sender == owner, "Only owner");
        require(_newOwner != address(0), "Zero address not allowed");
        pendingOwner = _newOwner;
        emit OwnershipTransferStarted(owner, _newOwner);
    }

    function acceptOwnership() external {
        require(msg.sender == pendingOwner, "Only pending owner");
        emit OwnershipTransferred(owner, pendingOwner);
        owner = pendingOwner;
        pendingOwner = address(0);
    }
}

