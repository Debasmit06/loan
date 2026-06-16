const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  applicantIncome: {
    type: Number,
    required: true
  },
  coapplicantIncome: {
    type: Number,
    required: true
  },
  loanAmount: {
    type: Number,
    required: true
  },
  loanAmountTerm: {
    type: Number,
    required: true
  },
  creditHistory: {
    type: Number,
    enum: [0, 1],
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female'],
    required: true
  },
  married: {
    type: String,
    enum: ['Yes', 'No'],
    required: true
  },
  dependents: {
    type: String,
    enum: ['0', '1', '2', '3+'],
    required: true
  },
  education: {
    type: String,
    enum: ['Graduate', 'Not Graduate'],
    required: true
  },
  selfEmployed: {
    type: String,
    enum: ['Yes', 'No'],
    required: true
  },
  propertyArea: {
    type: String,
    enum: ['Urban', 'Semiurban', 'Rural'],
    required: true
  },
  cibilScore: {
    type: Number,
    min: 300,
    max: 900
  },
  eligibility: {
    type: String,
    enum: ['Eligible', 'Not Eligible']
  },
  predictedAmount: {
    type: Number
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Loan', loanSchema);