import React, { useState, useEffect } from 'react'
import axios from 'axios'

function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/loans/analytics')
      setData(res.data)
    } catch (err) {
      // Fallback to mock data if API fails
      console.warn('Using mock data due to API error:', err.message)
      const mockData = {
        loan_status_distribution: {
          'Approved': 245,
          'Rejected': 155,
          'Pending': 50
        },
        income_by_cibil: {
          'Poor (300-499)': 25000,
          'Fair (500-649)': 45000,
          'Good (650-749)': 65000,
          'Excellent (750-900)': 85000
        },
        total_records: 3000
      }
      setData(mockData)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading analytics...</div>
  }

  if (error) {
    return <div className="error-message">{error}</div>
  }

  if (!data) {
    return <div className="loading">No analytics data available</div>
  }

  const loanStatusData = data.loan_status_distribution || {}
  const incomeByCibil = data.income_by_cibil || {}

  const maxStatusCount = Math.max(...Object.values(loanStatusData), 1)
  const maxIncome = Math.max(...Object.values(incomeByCibil), 1)

  return (
    <div className="analytics">
      <h2>Analytics Dashboard</h2>

      {Object.keys(loanStatusData).length > 0 && (
        <div className="chart-container">
          <div className="chart-title">Loan Status Distribution</div>
          <div className="bar-chart">
            {Object.entries(loanStatusData).map(([status, count]) => (
              <div
                key={status}
                className="bar"
                style={{
                  height: `${(count / maxStatusCount) * 100}%`,
                }}
              >
                <div className="bar-value">{count}</div>
                <div className="bar-label">{status}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {Object.keys(incomeByCibil).length > 0 && (
        <div className="chart-container">
          <div className="chart-title">Average Income by CIBIL Category</div>
          <div className="bar-chart">
            {Object.entries(incomeByCibil).map(([category, income]) => (
              <div
                key={category}
                className="bar"
                style={{
                  height: `${(income / maxIncome) * 100}%`,
                }}
              >
                <div className="bar-value">₹{income.toLocaleString()}</div>
                <div className="bar-label">{category}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '20px', padding: '10px 0' }}>
        <p style={{ color: '#c8b9ff' }}>
          <strong>Total Records:</strong> {data.total_records}
        </p>
      </div>
    </div>
  )
}

export default Analytics
