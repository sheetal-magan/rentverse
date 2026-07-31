const express = require("express");
const {
  mint,
  transfer,
  getBalance,
  getTokenInfo,
  getTransactions,
} = require("../controllers/tokenController");

const router = express.Router();

/**
 * @openapi
 * components:
 *   schemas:
 *     Transaction:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         timestamp:
 *           type: string
 *           format: date-time
 *         type:
 *           type: string
 *           enum: [mint, transfer]
 *         from:
 *           type: string
 *           nullable: true
 *           example: alice
 *         to:
 *           type: string
 *           example: bob
 *         amount:
 *           type: number
 *           example: 25
 */

/**
 * @openapi
 * /info:
 *   get:
 *     summary: Get token metadata and total supply
 *     tags: [Token]
 *     responses:
 *       200:
 *         description: Token info
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               name: RentVerse Token
 *               symbol: RVT
 *               totalSupply: 150
 */
router.route("/info").get(getTokenInfo);

/**
 * @openapi
 * /mint:
 *   post:
 *     summary: Mint new tokens to an address
 *     tags: [Token]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [to, amount]
 *             properties:
 *               to:
 *                 type: string
 *                 example: alice
 *               amount:
 *                 type: number
 *                 example: 100
 *     responses:
 *       201:
 *         description: Tokens minted
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               transaction:
 *                 id: 1
 *                 type: mint
 *                 from: null
 *                 to: alice
 *                 amount: 100
 *               balance: 100
 *       400:
 *         description: Invalid address or amount
 */
router.route("/mint").post(mint);

/**
 * @openapi
 * /transfer:
 *   post:
 *     summary: Transfer tokens from one address to another
 *     tags: [Token]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [from, to, amount]
 *             properties:
 *               from:
 *                 type: string
 *                 example: alice
 *               to:
 *                 type: string
 *                 example: bob
 *               amount:
 *                 type: number
 *                 example: 30
 *     responses:
 *       200:
 *         description: Transfer completed
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               transaction:
 *                 id: 3
 *                 type: transfer
 *                 from: alice
 *                 to: bob
 *                 amount: 30
 *               fromBalance: 70
 *               toBalance: 80
 *       400:
 *         description: Invalid address, invalid amount, or insufficient balance
 */
router.route("/transfer").post(transfer);

/**
 * @openapi
 * /balance/{address}:
 *   get:
 *     summary: Get the balance of an address
 *     tags: [Token]
 *     parameters:
 *       - in: path
 *         name: address
 *         required: true
 *         schema:
 *           type: string
 *         example: alice
 *     responses:
 *       200:
 *         description: Address balance
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               address: alice
 *               balance: 70
 */
router.route("/balance/:address").get(getBalance);

/**
 * @openapi
 * /transactions:
 *   get:
 *     summary: Get transaction history, optionally filtered by address
 *     tags: [Token]
 *     parameters:
 *       - in: query
 *         name: address
 *         required: false
 *         schema:
 *           type: string
 *         example: alice
 *     responses:
 *       200:
 *         description: List of transactions
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               transactions:
 *                 - id: 1
 *                   type: mint
 *                   from: null
 *                   to: alice
 *                   amount: 100
 */
router.route("/transactions").get(getTransactions);

module.exports = router;
