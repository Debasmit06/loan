from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
from loan_final import calculate_cibil, loan_eligibility, loan_amount

app = Flask(__name__)
CORS(app)

DATA_PATH = "loan_status_dataset_3000.csv"


def load_dataset():
    try:
        df = pd.read_csv(DATA_PATH)
        return df
    except FileNotFoundError:
        return None


@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        income = float(data['income'])
        existing_loans = int(data['existing_loans'])
        repayment_history = int(data['repayment_history'])
        credit_utilization = float(data['credit_utilization'])

        cibil_score = calculate_cibil(income, existing_loans, repayment_history, credit_utilization)
        eligibility = loan_eligibility(cibil_score)
        amount = loan_amount(income, cibil_score)

        return jsonify({
            'cibil_score': int(cibil_score),
            'eligibility': eligibility,
            'loan_amount': round(amount, 2),
            'success': True
        })
    except Exception as e:
        return jsonify({'error': str(e), 'success': False}), 400


@app.route('/api/dataset', methods=['GET'])
def get_dataset():
    df = load_dataset()
    if df is None:
        return jsonify({'error': 'Dataset not found', 'success': False}), 404

    df['Loan_Status'] = df['Loan_Status'].astype(str).str.strip()
    
    return jsonify({
        'data': df.head(20).to_dict(orient='records'),
        'total_records': len(df),
        'success': True
    })


@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    df = load_dataset()
    if df is None:
        return jsonify({'error': 'Dataset not found', 'success': False}), 404

    df['Loan_Status'] = df['Loan_Status'].astype(str).str.strip()

    status_counts = df['Loan_Status'].value_counts().to_dict()

    analytics = {
        'loan_status_distribution': status_counts,
        'total_records': len(df),
        'success': True
    }

    if 'Cibil_Score' in df.columns and 'Income' in df.columns:
        bins = [300, 500, 650, 750, 900]
        labels = ['Poor', 'Average', 'Good', 'Excellent']
        df['CIBIL_Category'] = pd.cut(df['Cibil_Score'], bins=bins, labels=labels)
        income_by_cibil = df.groupby('CIBIL_Category')['Income'].mean().round(2).to_dict()
        analytics['income_by_cibil'] = income_by_cibil

    return jsonify(analytics)


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


if __name__ == '__main__':
    app.run(debug=True, port=5000)
