import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns


def calculate_cibil(income, existing_loans, repayment_history, credit_utilization):
    score = 300

    if income > 100000:
        score += 200
    elif income > 50000:
        score += 150
    else:
        score += 100

    score -= existing_loans * 30

    if repayment_history == 1:
        score += 200
    else:
        score -= 100

    if credit_utilization < 30:
        score += 150
    elif credit_utilization < 60:
        score += 100
    else:
        score -= 50

    return max(300, min(900, score))


def loan_eligibility(cibil_score):
    if cibil_score >= 650:
        return "Approved"
    elif cibil_score >= 500:
        return "Conditionally Approved"
    else:
        return "Rejected"


def loan_amount(income, cibil_score):
    base_amount = income * 10
    if cibil_score >= 750:
        return base_amount
    elif cibil_score >= 650:
        return base_amount * 0.6
    else:
        return base_amount * 0.2


def get_user_input():
    income = float(input("Enter Monthly Income: "))
    existing_loans = int(input("Enter Number of Existing Loans: "))
    repayment_history = int(input("Good Repayment History? (1 = Yes, 0 = No): "))
    credit_utilization = float(input("Enter Credit Utilization (%): "))
    return income, existing_loans, repayment_history, credit_utilization


def display_loan_prediction():
    print("\n===== Loan Prediction App =====\n")

    income, existing_loans, repayment_history, credit_utilization = get_user_input()
    cibil_score = calculate_cibil(income, existing_loans, repayment_history, credit_utilization)
    eligibility = loan_eligibility(cibil_score)
    amount = loan_amount(income, cibil_score)

    data = pd.DataFrame({
        "Income": [income],
        "Existing Loans": [existing_loans],
        "Repayment History": [repayment_history],
        "Credit Utilization": [credit_utilization],
        "CIBIL Score": [cibil_score],
        "Loan Status": [eligibility],
        "Loan Amount": [amount]
    })

    print("\n===== Result =====")
    print(data)


def analyze_loan_dataset(csv_path="loan_status_dataset_3000.csv"):
    try:
        df = pd.read_csv(csv_path)
    except FileNotFoundError:
        print(f"Dataset not found: {csv_path}")
        return

    df['Loan_Status'] = df['Loan_Status'].astype(str).str.strip()

    loan_counts = df['Loan_Status'].value_counts()
    plt.figure()
    ax = loan_counts.plot(kind='bar')
    plt.xlabel("Loan Status")
    plt.ylabel("Number of Applications")
    plt.title("Loan Approval Status Distribution")

    for i, v in enumerate(loan_counts):
        plt.text(i, v, str(v), ha='center')

    plt.tight_layout()
    plt.show()

    if 'Cibil_Score' in df.columns and 'Income' in df.columns:
        bins = [300, 500, 650, 750, 900]
        labels = ['Poor', 'Average', 'Good', 'Excellent']
        df['CIBIL_Category'] = pd.cut(df['Cibil_Score'], bins=bins, labels=labels)
        income_by_cibil = df.groupby('CIBIL_Category')['Income'].mean()

        plt.figure()
        income_by_cibil.plot(kind='bar')
        plt.xlabel("CIBIL Score Category")
        plt.ylabel("Average Income")
        plt.title("Average Income by CIBIL Score Category")

        for index, value in enumerate(income_by_cibil):
            plt.text(index, value, round(value, 2), ha='center', va='bottom')

        plt.tight_layout()
        plt.show()
    else:
        print("Required columns for CIBIL analysis are not present in the dataset.")


def main():
    display_loan_prediction()
    run_analysis = input("\nDo you want to run dataset analysis too? (y/n): ").strip().lower()
    if run_analysis == 'y':
        analyze_loan_dataset()


if __name__ == "__main__":
    main()
