const express = require('express');
const jwt = require('jsonwebtoken');
const Loan = require('../models/Loan');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const router = express.Router();

// Middleware to verify JWT token
const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// Loan calculation functions
function calculateCibil(income, existingLoans, repaymentHistory, creditUtilization) {
  let score = 300;

  if (income > 100000) {
    score += 200;
  } else if (income > 50000) {
    score += 150;
  } else {
    score += 100;
  }

  score -= existingLoans * 30;

  if (repaymentHistory === 1) {
    score += 200;
  } else {
    score -= 100;
  }

  if (creditUtilization < 30) {
    score += 150;
  } else if (creditUtilization < 60) {
    score += 100;
  } else {
    score -= 50;
  }

  return Math.max(300, Math.min(900, score));
}

function loanEligibility(cibilScore) {
  if (cibilScore >= 650) {
    return "Eligible";
  } else {
    return "Not Eligible";
  }
}

function loanAmount(income, cibilScore) {
  const baseAmount = income * 10;
  if (cibilScore >= 750) {
    return baseAmount;
  } else if (cibilScore >= 650) {
    return baseAmount * 0.6;
  } else {
    return baseAmount * 0.2;
  }
}

// Predict loan
router.post('/predict', auth, async (req, res) => {
  try {
    const {
      applicantIncome,
      coapplicantIncome,
      loanAmount: requestedAmount,
      loanAmountTerm,
      creditHistory,
      gender,
      married,
      dependents,
      education,
      selfEmployed,
      propertyArea,
      existingLoans = 0,
      repaymentHistory = 1,
      creditUtilization = 30
    } = req.body;

    const totalIncome = applicantIncome + coapplicantIncome;
    const cibilScore = calculateCibil(totalIncome, existingLoans, repaymentHistory, creditUtilization);
    const eligibility = loanEligibility(cibilScore);
    const predictedAmount = loanAmount(totalIncome, cibilScore);

    // Save loan application
    const loan = new Loan({
      user: req.user.id,
      applicantIncome,
      coapplicantIncome,
      loanAmount: requestedAmount,
      loanAmountTerm,
      creditHistory,
      gender,
      married,
      dependents,
      education,
      selfEmployed,
      propertyArea,
      cibilScore,
      eligibility,
      predictedAmount,
      status: eligibility === 'Eligible' ? 'Approved' : 'Rejected'
    });

    await loan.save();

    res.json({
      cibilScore,
      eligibility,
      predictedAmount,
      status: loan.status
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get user's loan history
router.get('/history', auth, async (req, res) => {
  try {
    const loans = await Loan.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(loans);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get dataset (read from CSV file)
router.get('/dataset', async (req, res) => {
  try {
    const csvFilePath = path.join(__dirname, '../../loan_status_dataset_3000.csv');
    const results = [];

    // Check if file exists
    if (!fs.existsSync(csvFilePath)) {
      return res.status(404).json({
        error: 'Dataset file not found',
        message: 'The loan_status_dataset_3000.csv file is missing'
      });
    }

    // Read and parse CSV
    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        // Return first 100 records for performance
        const limitedResults = results.slice(0, 100);
        res.json({
          data: limitedResults,
          total_records: results.length,
          displayed_records: limitedResults.length,
          columns: Object.keys(limitedResults[0] || {}),
          message: `Showing ${limitedResults.length} of ${results.length} loan records`
        });
      })
      .on('error', (error) => {
        console.error('Error reading CSV:', error);
        res.status(500).json({
          error: 'Failed to read dataset',
          message: 'Error parsing CSV file'
        });
      });
  } catch (err) {
    console.error('Dataset route error:', err);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to load dataset'
    });
  }
});

// Debug: return CSV file modification time to help confirm server reads latest file
router.get('/dataset-mtime', async (req, res) => {
  try {
    const csvFilePath = path.join(__dirname, '../../loan_status_dataset_3000.csv');
    if (!fs.existsSync(csvFilePath)) {
      return res.status(404).json({ error: 'Dataset file not found' });
    }
    const stats = fs.statSync(csvFilePath);
    return res.json({
      path: csvFilePath,
      mtime: stats.mtime,
      size: stats.size
    });
  } catch (err) {
    console.error('Error getting CSV mtime:', err);
    res.status(500).json({ error: 'Failed to get dataset mtime' });
  }
});

// Debug: return full CSV content (raw) for checking exact file served
router.get('/dataset-raw', async (req, res) => {
  try {
    const csvFilePath = path.join(__dirname, '../../loan_status_dataset_3000.csv');
    if (!fs.existsSync(csvFilePath)) {
      return res.status(404).json({ error: 'Dataset file not found' });
    }
    const content = fs.readFileSync(csvFilePath, 'utf8');
    res.type('text/plain').send(content);
  } catch (err) {
    console.error('Error reading raw CSV:', err);
    res.status(500).json({ error: 'Failed to read raw CSV' });
  }
});

// Debug: return first non-header CSV row as JSON for quick verification
router.get('/dataset-sample', async (req, res) => {
  try {
    const csvFilePath = path.join(__dirname, '../../loan_status_dataset_3000.csv');
    if (!fs.existsSync(csvFilePath)) {
      return res.status(404).json({ error: 'Dataset file not found' });
    }
    const content = fs.readFileSync(csvFilePath, 'utf8');
    const lines = content.split(/\r?\n/).filter(Boolean);
    const header = lines[0] ? lines[0].split(',') : [];
    const row = lines[1] ? lines[1].split(',') : [];
    const obj = {};
    header.forEach((h, i) => { obj[h] = row[i] || null; });
    res.json({ header, sample: obj, sample_line: lines[1] || null });
  } catch (err) {
    console.error('Error reading sample CSV:', err);
    res.status(500).json({ error: 'Failed to read sample CSV' });
  }
});

// Get analytics data for the logged-in user
router.get('/analytics', auth, async (req, res) => {
  try {
    const userLoans = await Loan.find({ user: req.user.id });

    const totalLoans = userLoans.length;
    const approvedLoans = userLoans.filter((loan) => loan.status === 'Approved').length;
    const rejectedLoans = userLoans.filter((loan) => loan.status === 'Rejected').length;
    const pendingLoans = userLoans.filter((loan) => loan.status === 'Pending').length;

    const cibilCategories = {
      'Poor (300-499)': { sumIncome: 0, count: 0 },
      'Fair (500-649)': { sumIncome: 0, count: 0 },
      'Good (650-749)': { sumIncome: 0, count: 0 },
      'Excellent (750-900)': { sumIncome: 0, count: 0 }
    };

    userLoans.forEach((loan) => {
      const score = loan.cibilScore || 0;
      const totalIncome = (loan.applicantIncome || 0) + (loan.coapplicantIncome || 0);
      let category = 'Poor (300-499)';

      if (score >= 750) {
        category = 'Excellent (750-900)';
      } else if (score >= 650) {
        category = 'Good (650-749)';
      } else if (score >= 500) {
        category = 'Fair (500-649)';
      }

      cibilCategories[category].sumIncome += totalIncome;
      cibilCategories[category].count += 1;
    });

    const incomeByCibil = Object.fromEntries(
      Object.entries(cibilCategories).map(([category, stats]) => [
        category,
        stats.count > 0 ? Math.round(stats.sumIncome / stats.count) : 0
      ])
    );

    res.json({
      loan_status_distribution: {
        'Approved': approvedLoans,
        'Rejected': rejectedLoans,
        'Pending': pendingLoans
      },
      income_by_cibil: incomeByCibil,
      total_records: totalLoans
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;