import React, { useState, useEffect } from 'react'
import axios from 'axios'

const Dashboard = () => {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLoanHistory()
  }, [])

  const fetchLoanHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/loans/history')
      setLoans(res.data)
    } catch (err) {
      console.error('Error fetching loan history:', err)
    }
    setLoading(false)
  }

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Applications</h3>
          <p className="stat-number">{loans.length}</p>
        </div>
        <div className="stat-card">
          <h3>Approved Loans</h3>
          <p className="stat-number">{loans.filter(loan => loan.status === 'Approved').length}</p>
        </div>
        <div className="stat-card">
          <h3>Rejected Loans</h3>
          <p className="stat-number">{loans.filter(loan => loan.status === 'Rejected').length}</p>
        </div>
      </div>

      <div className="recent-applications">
        <h3>Recent Applications</h3>
        {loans.length === 0 ? (
          <p>No loan applications yet. <a href="/predict">Make your first prediction</a></p>
        ) : (
          <div className="applications-list">
            {loans.slice(0, 5).map(loan => (
              <div key={loan._id} className="application-card">
                <div className="application-info">
                  <p><strong>Amount:</strong> ₹{loan.loanAmount.toLocaleString()}</p>
                  <p><strong>CIBIL Score:</strong> {loan.cibilScore}</p>
                  <p><strong>Status:</strong>
                    <span className={`status ${loan.status.toLowerCase()}`}>
                      {loan.status}
                    </span>
                  </p>
                  <p><strong>Date:</strong> {new Date(loan.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard