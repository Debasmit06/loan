import React, { useState } from 'react'
import axios from 'axios'

function PredictionForm() {
  const [formData, setFormData] = useState({
    applicantIncome: 50000,
    coapplicantIncome: 0,
    loanAmount: 100000,
    loanAmountTerm: 360,
    creditHistory: 1,
    gender: 'Male',
    married: 'No',
    dependents: '0',
    education: 'Graduate',
    selfEmployed: 'No',
    propertyArea: 'Urban',
    existingLoans: 0,
    repaymentHistory: 1,
    creditUtilization: 30
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: isNaN(value) ? value : parseFloat(value),
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await axios.post('http://localhost:5000/api/loans/predict', formData)
      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.msg || 'Prediction failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="prediction-form">
      <h2>Loan Prediction</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="applicantIncome">Applicant Income (₹)</label>
            <input
              type="number"
              id="applicantIncome"
              name="applicantIncome"
              value={formData.applicantIncome}
              onChange={handleChange}
              min="0"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="coapplicantIncome">Co-applicant Income (₹)</label>
            <input
              type="number"
              id="coapplicantIncome"
              name="coapplicantIncome"
              value={formData.coapplicantIncome}
              onChange={handleChange}
              min="0"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="loanAmount">Loan Amount (₹)</label>
            <input
              type="number"
              id="loanAmount"
              name="loanAmount"
              value={formData.loanAmount}
              onChange={handleChange}
              min="0"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="loanAmountTerm">Loan Term (months)</label>
            <input
              type="number"
              id="loanAmountTerm"
              name="loanAmountTerm"
              value={formData.loanAmountTerm}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="gender">Gender</label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="married">Married</label>
            <select
              id="married"
              name="married"
              value={formData.married}
              onChange={handleChange}
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="dependents">Dependents</label>
            <select
              id="dependents"
              name="dependents"
              value={formData.dependents}
              onChange={handleChange}
            >
              <option value="0">0</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3+">3+</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="education">Education</label>
            <select
              id="education"
              name="education"
              value={formData.education}
              onChange={handleChange}
            >
              <option value="Graduate">Graduate</option>
              <option value="Not Graduate">Not Graduate</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="selfEmployed">Self Employed</label>
            <select
              id="selfEmployed"
              name="selfEmployed"
              value={formData.selfEmployed}
              onChange={handleChange}
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="propertyArea">Property Area</label>
            <select
              id="propertyArea"
              name="propertyArea"
              value={formData.propertyArea}
              onChange={handleChange}
            >
              <option value="Urban">Urban</option>
              <option value="Semiurban">Semiurban</option>
              <option value="Rural">Rural</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="creditHistory">Credit History</label>
            <select
              id="creditHistory"
              name="creditHistory"
              value={formData.creditHistory}
              onChange={handleChange}
            >
              <option value={1}>Good (1)</option>
              <option value={0}>Poor (0)</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="existingLoans">Existing Loans</label>
            <input
              type="number"
              id="existingLoans"
              name="existingLoans"
              value={formData.existingLoans}
              onChange={handleChange}
              min="0"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="repaymentHistory">Good Repayment History</label>
            <select
              id="repaymentHistory"
              name="repaymentHistory"
              value={formData.repaymentHistory}
              onChange={handleChange}
            >
              <option value={1}>Yes</option>
              <option value={0}>No</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="creditUtilization">Credit Utilization (%)</label>
            <input
              type="number"
              id="creditUtilization"
              name="creditUtilization"
              value={formData.creditUtilization}
              onChange={handleChange}
              min="0"
              max="100"
            />
          </div>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Calculating...' : 'Predict Loan Eligibility'}
        </button>

        {error && <div className="error-message">{error}</div>}
      </form>

      {result && (
        <div className="prediction-result">
          <h3>Prediction Result</h3>
          <div className="result-grid">
            <div className="result-item">
              <span className="result-label">CIBIL Score:</span>
              <span className="result-value">{result.cibilScore}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Eligibility:</span>
              <span className={`result-value ${result.eligibility === 'Eligible' ? 'eligible' : 'not-eligible'}`}>
                {result.eligibility}
              </span>
            </div>
            <div className="result-item">
              <span className="result-label">Predicted Amount:</span>
              <span className="result-value">₹{result.predictedAmount?.toLocaleString()}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Status:</span>
              <span className={`result-value ${result.status === 'Approved' ? 'approved' : 'rejected'}`}>
                {result.status}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PredictionForm
