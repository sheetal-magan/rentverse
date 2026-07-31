const fs = require("fs");
const path = require("path");

// Simulates an ERC20-style token ledger (mint / transfer / balanceOf) entirely
// in application memory + a JSON file for persistence. No web3/ethers/RPC
// calls - this is a stand-in for a real chain so the API can be integrated
// and demoed without a wallet, node, or gas.
const LEDGER_FILE = path.join(__dirname, "..", "data", "tokenLedger.json");

const TOKEN_NAME = "RentVerse Token";
const TOKEN_SYMBOL = "RVT";

function loadState() {
  try {
    const raw = fs.readFileSync(LEDGER_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return {
      balances: parsed.balances || {},
      totalSupply: parsed.totalSupply || 0,
      transactions: parsed.transactions || [],
    };
  } catch (err) {
    return { balances: {}, totalSupply: 0, transactions: [] };
  }
}

function saveState(state) {
  fs.writeFileSync(LEDGER_FILE, JSON.stringify(state, null, 2));
}

class InsufficientBalanceError extends Error {}
class InvalidAmountError extends Error {}
class InvalidAddressError extends Error {}

class TokenLedger {
  constructor() {
    const state = loadState();
    this.balances = state.balances;
    this.totalSupply = state.totalSupply;
    this.transactions = state.transactions;
  }

  #persist() {
    saveState({
      balances: this.balances,
      totalSupply: this.totalSupply,
      transactions: this.transactions,
    });
  }

  #assertAddress(address) {
    if (!address || typeof address !== "string") {
      throw new InvalidAddressError("A valid address is required");
    }
  }

  #assertAmount(amount) {
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      throw new InvalidAmountError("Amount must be a positive number");
    }
  }

  #recordTransaction(entry) {
    const transaction = {
      id: this.transactions.length + 1,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.transactions.push(transaction);
    return transaction;
  }

  mint(to, amount) {
    this.#assertAddress(to);
    this.#assertAmount(amount);

    this.balances[to] = (this.balances[to] || 0) + amount;
    this.totalSupply += amount;

    const transaction = this.#recordTransaction({
      type: "mint",
      from: null,
      to,
      amount,
    });
    this.#persist();

    return { transaction, balance: this.balances[to] };
  }

  transfer(from, to, amount) {
    this.#assertAddress(from);
    this.#assertAddress(to);
    this.#assertAmount(amount);

    const fromBalance = this.balances[from] || 0;
    if (fromBalance < amount) {
      throw new InsufficientBalanceError(
        `Address ${from} has insufficient balance`
      );
    }

    this.balances[from] = fromBalance - amount;
    this.balances[to] = (this.balances[to] || 0) + amount;

    const transaction = this.#recordTransaction({
      type: "transfer",
      from,
      to,
      amount,
    });
    this.#persist();

    return {
      transaction,
      fromBalance: this.balances[from],
      toBalance: this.balances[to],
    };
  }

  balanceOf(address) {
    this.#assertAddress(address);
    return this.balances[address] || 0;
  }

  getTotalSupply() {
    return this.totalSupply;
  }

  getTransactions(address) {
    if (!address) return this.transactions;
    return this.transactions.filter((tx) => tx.from === address || tx.to === address);
  }
}

module.exports = {
  ledger: new TokenLedger(),
  TOKEN_NAME,
  TOKEN_SYMBOL,
  InsufficientBalanceError,
  InvalidAmountError,
  InvalidAddressError,
};
