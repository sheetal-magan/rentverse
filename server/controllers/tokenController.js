const asyncErrorHandler = require("../middlewares/helpers/asyncErrorHandler");
const ErrorHandler = require("../utils/errorHandler");
const {
  ledger,
  TOKEN_NAME,
  TOKEN_SYMBOL,
  InsufficientBalanceError,
  InvalidAmountError,
  InvalidAddressError,
} = require("../utils/tokenLedger");

function toLedgerError(next, err) {
  if (
    err instanceof InsufficientBalanceError ||
    err instanceof InvalidAmountError ||
    err instanceof InvalidAddressError
  ) {
    return next(new ErrorHandler(err.message, 400));
  }
  return next(err);
}

// Mint new tokens to an address
exports.mint = asyncErrorHandler(async (req, res, next) => {
  const { to, amount } = req.body;

  try {
    const { transaction, balance } = ledger.mint(to, amount);
    res.status(201).json({ success: true, transaction, balance });
  } catch (err) {
    return toLedgerError(next, err);
  }
});

// Transfer tokens between two addresses
exports.transfer = asyncErrorHandler(async (req, res, next) => {
  const { from, to, amount } = req.body;

  try {
    const { transaction, fromBalance, toBalance } = ledger.transfer(from, to, amount);
    res.status(200).json({ success: true, transaction, fromBalance, toBalance });
  } catch (err) {
    return toLedgerError(next, err);
  }
});

// Get the balance of a single address
exports.getBalance = asyncErrorHandler(async (req, res, next) => {
  const { address } = req.params;

  try {
    const balance = ledger.balanceOf(address);
    res.status(200).json({ success: true, address, balance });
  } catch (err) {
    return toLedgerError(next, err);
  }
});

// Get token metadata + total supply
exports.getTokenInfo = asyncErrorHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    name: TOKEN_NAME,
    symbol: TOKEN_SYMBOL,
    totalSupply: ledger.getTotalSupply(),
  });
});

// Get transaction history, optionally filtered by address
exports.getTransactions = asyncErrorHandler(async (req, res, next) => {
  const { address } = req.query;
  const transactions = ledger.getTransactions(address);
  res.status(200).json({ success: true, transactions });
});
