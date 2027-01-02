// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ZeroHumanReceiptVerifier {
    address public owner;
    address public trustedAttestor;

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

    constructor(address _attestor) {
        owner = msg.sender;
        trustedAttestor = _attestor;
    }
    function verifyAndCommit(
        bytes32 receiptHash,
        bytes32 nullifierHash,
        bytes calldata signature
    ) external returns (bool) {
        require(!usedNullifiers[nullifierHash], "Nullifier already used");
        require(!verifiedReceipts[receiptHash].valid, "Receipt already exists");

        bytes32 ethSignedHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", receiptHash)
        );
        require(recoverSigner(ethSignedHash, signature) == trustedAttestor, "Invalid attestor");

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
    function recoverSigner(bytes32 _ethSignedMessageHash, bytes memory _signature)
        internal
        pure
        returns (address)
    {
        require(_signature.length == 65, "Invalid signature length");
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := mload(add(_signature, 32))
            s := mload(add(_signature, 64))
            v := byte(0, mload(add(_signature, 96)))
        }
        if (v < 27) v += 27;
        require(v == 27 || v == 28, "Invalid v value");
        return ecrecover(_ethSignedMessageHash, v, r, s);
    }

    function updateAttestor(address _newAttestor) external {
        require(msg.sender == owner, "Only owner");
        trustedAttestor = _newAttestor;
    }
}
