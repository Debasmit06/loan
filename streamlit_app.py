import pandas as pd
import streamlit as st
from loan_final import calculate_cibil, loan_eligibility, loan_amount

DATA_PATH = "loan_status_dataset_3000.csv"


def load_dataset(path: str):
    try:
        df = pd.read_csv(path)
        return df
    except FileNotFoundError:
        return None


def display_app_header():
    st.title("Loan Prediction and Analysis")
    st.markdown(
        "Use the form below to estimate a loan decision and explore the loan dataset with interactive charts."
    )


def prediction_form():
    st.header("Loan Prediction")
    with st.form(key="prediction_form"):
        income = st.number_input("Monthly Income", min_value=0.0, value=50000.0, step=1000.0)
        existing_loans = st.number_input("Number of Existing Loans", min_value=0, value=0, step=1)
        repayment_history = st.selectbox("Good Repayment History?", options=[1, 0], format_func=lambda x: "Yes" if x == 1 else "No")
        credit_utilization = st.slider("Credit Utilization (%)", min_value=0.0, max_value=100.0, value=30.0, step=1.0)
        submitted = st.form_submit_button("Calculate Loan Eligibility")

    if submitted:
        cibil_score = calculate_cibil(income, existing_loans, repayment_history, credit_utilization)
        eligibility = loan_eligibility(cibil_score)
        amount = loan_amount(income, cibil_score)

        st.subheader("Prediction Result")
        st.metric("CIBIL Score", int(cibil_score))
        st.metric("Loan Eligibility", eligibility)
        st.metric("Estimated Loan Amount", f"₹{amount:,.2f}")

        st.write("### Input Summary")
        summary = {
            "Monthly Income": income,
            "Existing Loans": existing_loans,
            "Good Repayment History": "Yes" if repayment_history == 1 else "No",
            "Credit Utilization (%)": credit_utilization,
        }
        st.json(summary)


def dataset_analysis(df: pd.DataFrame):
    st.header("Loan Dataset Analysis")
    st.write("Showing dataset preview and summary charts.")

    st.write("### Dataset Preview")
    st.dataframe(df.head(10))

    if "Loan_Status" in df.columns:
        status_counts = df["Loan_Status"].astype(str).str.strip().value_counts()
        st.write("### Loan Status Distribution")
        st.bar_chart(status_counts)

    cibil_present = "Cibil_Score" in df.columns or "CIBIL_Score" in df.columns
    income_present = "Income" in df.columns or "ApplicantIncome" in df.columns
    if cibil_present and income_present:
        cibil_col = "Cibil_Score" if "Cibil_Score" in df.columns else "CIBIL_Score"
        income_col = "Income" if "Income" in df.columns else "ApplicantIncome"
        bins = [300, 500, 650, 750, 900]
        labels = ["Poor", "Average", "Good", "Excellent"]
        df = df.copy()
        df["CIBIL_Category"] = pd.cut(df[cibil_col], bins=bins, labels=labels)
        income_by_cibil = df.groupby("CIBIL_Category")[income_col].mean().round(2)
        st.write("### Average Income by CIBIL Category")
        st.bar_chart(income_by_cibil)
    else:
        st.warning("Dataset does not contain the required columns for CIBIL-income analysis.")


def main():
    display_app_header()
    prediction_form()

    df = load_dataset(DATA_PATH)
    if df is not None:
        st.sidebar.success("Dataset loaded successfully")
        if st.sidebar.checkbox("Show dataset analysis", value=True):
            dataset_analysis(df)
    else:
        st.sidebar.error(f"Dataset not found: {DATA_PATH}")
        st.warning("Put the dataset CSV file in the same folder as this app.")


if __name__ == "__main__":
    main()
