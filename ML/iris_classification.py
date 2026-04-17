import pandas as pd
import os
import warnings
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score

# Ignore warnings for clean output
warnings.filterwarnings('ignore')

def main():
    print("Loading Iris dataset...")
    
    # Check for local Iris.csv (Kaggle format)
    # If not present, download a standard Kaggle-compatible one
    if os.path.exists('Iris.csv'):
        print("Found local Iris.csv")
        df = pd.read_csv('Iris.csv')
    else:
        print("Iris.csv not found locally. Downloading standard Iris dataset...")
        try:
            url = 'https://raw.githubusercontent.com/uiuc-cse/data-fa14/gh-pages/data/iris.csv'
            df = pd.read_csv(url)
            # Rename to match standard Kaggle columns
            df.columns = ['SepalLengthCm', 'SepalWidthCm', 'PetalLengthCm', 'PetalWidthCm', 'Species']
            df.to_csv('Iris.csv', index=False)
            print("Successfully saved as Iris.csv")
        except Exception as e:
            print("Failed to download data. Please place Kaggle's Iris.csv in the script directory.")
            return

    # Kaggle dataset often has an 'Id' column, which we should drop
    if 'Id' in df.columns:
        df = df.drop('Id', axis=1)

    print(f"Dataset shape: {df.shape[0]} samples, {df.shape[1]} features.")
    
    X = df.drop('Species', axis=1)
    y = df['Species']
    
    # Check if dataset targets are string (like 'Iris-setosa')
    classes = y.unique()
    print("\nSpecies inside dataset:")
    for c in classes:
        print("-", c)

    # Split the dataset into training and testing sets (80% train, 20% test)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    print("\n--- Training K-Nearest Neighbors (K-NN) Classifier ---")
    knn_model = KNeighborsClassifier(n_neighbors=5)
    knn_model.fit(X_train, y_train)
    knn_predictions = knn_model.predict(X_test)
    
    knn_accuracy = accuracy_score(y_test, knn_predictions)
    print(f"K-NN Accuracy  : {knn_accuracy:.4f}")
    
    print("\n--- Training Decision Tree Classifier ---")
    dt_model = DecisionTreeClassifier(random_state=42)
    dt_model.fit(X_train, y_train)
    dt_predictions = dt_model.predict(X_test)
    
    dt_accuracy = accuracy_score(y_test, dt_predictions)
    print(f"Decision Tree Accuracy  : {dt_accuracy:.4f}")
    
    print("\n=============================================")
    print("--- Classifying a New Flower ---")
    print("=============================================")
    # Example user measurements: SepalLengthCm, SepalWidthCm, PetalLengthCm, PetalWidthCm
    # (e.g., passing values typically belonging to Setosa)
    sample_flower = [[5.1, 3.5, 1.4, 0.2]] 
    feature_names = X.columns.tolist()
    
    # Create DataFrame to avoid warnings about feature names missing
    sample_df = pd.DataFrame(sample_flower, columns=feature_names)
    
    print(f"Input Features:")
    for feature, value in zip(feature_names, sample_flower[0]):
        print(f"  {feature}: {value}")
    
    knn_pred = knn_model.predict(sample_df)[0]
    dt_pred = dt_model.predict(sample_df)[0]
    
    print(f"\nPredictions for the new flower:")
    print(f"  > K-NN Model Prediction        : {knn_pred}")
    print(f"  > Decision Tree Model Prediction: {dt_pred}")

if __name__ == "__main__":
    main()
