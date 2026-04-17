import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.datasets import mnist
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
from sklearn.metrics import confusion_matrix
import os

def load_and_preprocess_data():
    print("Loading MNIST dataset...")
    # Load dataset
    (x_train, y_train), (x_test, y_test) = mnist.load_data()
    
    # Normalize pixel values to be between 0 and 1
    x_train, x_test = x_train / 255.0, x_test / 255.0
    
    # Reshape images to include a channel dimension
    # (batch_size, 28, 28, 1) instead of (batch_size, 28, 28)
    x_train = x_train.reshape((-1, 28, 28, 1))
    x_test = x_test.reshape((-1, 28, 28, 1))
    
    print(f"Training data shape: {x_train.shape}, labels: {y_train.shape}")
    print(f"Testing data shape: {x_test.shape}, labels: {y_test.shape}")
    
    return (x_train, y_train), (x_test, y_test)

def build_model():
    print("Building CNN model...")
    model = models.Sequential([
        layers.Conv2D(32, (3, 3), activation='relu', input_shape=(28, 28, 1)),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.Flatten(),
        layers.Dense(64, activation='relu'),
        layers.Dense(10, activation='softmax')
    ])
    
    model.compile(optimizer='adam',
                  loss='sparse_categorical_crossentropy',
                  metrics=['accuracy'])
    
    model.summary()
    return model

def train_model(model, x_train, y_train, x_test, y_test, epochs=5):
    print(f"Training model for {epochs} epochs...")
    history = model.fit(x_train, y_train, epochs=epochs, 
                        validation_data=(x_test, y_test))
    return history

def evaluate_model(model, x_test, y_test, history):
    print("Evaluating model...")
    test_loss, test_acc = model.evaluate(x_test,  y_test, verbose=2)
    print(f"\\nTest accuracy: {test_acc:.4f}\\n")
    
    # Predict classes
    y_pred_probs = model.predict(x_test)
    y_pred = np.argmax(y_pred_probs, axis=1)
    
    # Confusion Matrix
    cm = confusion_matrix(y_test, y_pred)
    
    # Plotting
    plt.figure(figsize=(14, 5))
    
    # Plot accuracy
    plt.subplot(1, 3, 1)
    plt.plot(history.history['accuracy'], label='Training Accuracy')
    plt.plot(history.history['val_accuracy'], label='Validation Accuracy')
    plt.title('Accuracy over Epochs')
    plt.xlabel('Epoch')
    plt.ylabel('Accuracy')
    plt.legend(loc='lower right')
    
    # Plot loss
    plt.subplot(1, 3, 2)
    plt.plot(history.history['loss'], label='Training Loss')
    plt.plot(history.history['val_loss'], label='Validation Loss')
    plt.title('Loss over Epochs')
    plt.xlabel('Epoch')
    plt.ylabel('Loss')
    plt.legend(loc='upper right')
    
    # Plot confusion matrix
    plt.subplot(1, 3, 3)
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=range(10), yticklabels=range(10))
    plt.xlabel('Predicted Label')
    plt.ylabel('True Label')
    plt.title('Confusion Matrix')
    
    plt.tight_layout()
    plt.savefig('evaluation_results.png')
    print("Saved evaluation results to evaluation_results.png")

def main():
    (x_train, y_train), (x_test, y_test) = load_and_preprocess_data()
    model = build_model()
    
    # Train
    history = train_model(model, x_train, y_train, x_test, y_test, epochs=3)
    
    # Evaluate
    evaluate_model(model, x_test, y_test, history)
    
    # Save Model
    model_path = 'digit_classifier.keras'
    model.save(model_path)
    print(f"Model saved to {model_path}")

if __name__ == '__main__':
    main()
