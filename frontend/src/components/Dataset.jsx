import React, { useState, useEffect } from 'react'
import axios from 'axios'

function Dataset() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchDataset()
  }, [])

  const fetchDataset = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/loans/dataset')
      setData(res.data)
    } catch (err) {
      setError('Failed to load dataset')
      console.error('Error fetching dataset:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading dataset...</div>
  }

  if (error) {
    return <div className="error-message">{error}</div>
  }

  if (!data || !data.data || data.data.length === 0) {
    return (
      <div className="dataset">
        <h2>Loan Dataset</h2>
        <div className="dataset-info">
          <p>No dataset available or file not found.</p>
          <p>Make sure the <code>loan_status_dataset_3000.csv</code> file exists in the project root.</p>
        </div>
      </div>
    )
  }

  const records = data.data
  const columns = data.columns || Object.keys(records[0])

  return (
    <div className="dataset">
      <h2>Loan Dataset Preview</h2>
      <div className="dataset-info">
        <p style={{ color: '#c8b9ff', marginBottom: '1rem' }}>
          {data.message}
        </p>
        <p style={{ color: '#a76cff', fontSize: '0.9rem' }}>
          <strong>Columns:</strong> {columns.join(', ')}
        </p>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col}>{col.replace(/_/g, ' ')}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map((record, idx) => (
              <tr key={idx}>
                {columns.map((col) => (
                  <td key={`${idx}-${col}`}>{record[col] || 'N/A'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Dataset
