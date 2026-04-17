import tensorflow as tf
from tensorflow.keras.preprocessing.image import load_img, img_to_array
import numpy as np
import matplotlib.pyplot as plt
import sys
import os

def prepare_image(image_path):
    """
    Loads an image and preprocesses it appropriately for the MNIST model.
    The model expects a 28x28 grayscale image with white digits on a black background
    normalized to the [0, 1] range.
    """
    # Load the image in grayscale and resize it to 28x28
    img = load_img(image_path, color_mode="grayscale", target_size=(28, 28))
    img_array = img_to_array(img)
    
    # Check if the image needs to be inverted (MNIST has black background, white digits)
    # If the corners are bright (i.e. > 128), invert the image
    if img_array[0,0] > 128:
        img_array = 255 - img_array
        
    # Normalize the pixel values (between 0 and 1)
    img_array = img_array / 255.0
    
    # Reshape the array to include a batch dimension and channel dimension
    img_array = img_array.reshape((1, 28, 28, 1))
    
    return img_array, img

def main():
    if len(sys.argv) < 2:
        print("Usage: python test_prediction.py path_to_image.png")
        sys.exit(1)
        
    image_path = sys.argv[1]
    model_path = 'digit_classifier.keras'
    
    if not os.path.exists(image_path):
        print(f"Error: Image field {image_path} not found.")
        sys.exit(1)
        
    if not os.path.exists(model_path):
        print(f"Error: Model {model_path} not found. Please run digit_classification.py first.")
        sys.exit(1)

    print(f"Loading model from {model_path}...")
    model = tf.keras.models.load_model(model_path)
    
    print(f"Processing image {image_path}...")
    img_array, original_img = prepare_image(image_path)
    
    # Predict the class probabilities
    predictions = model.predict(img_array)
    predicted_class = np.argmax(predictions[0])
    confidence = predictions[0][predicted_class] * 100
    
    # Display the result
    print("-" * 30)
    print(f"Prediction: {predicted_class}")
    print(f"Confidence: {confidence:.2f}%")
    print("-" * 30)
    
    # Show the image with prediction
    plt.imshow(original_img, cmap='gray')
    plt.title(f"Predicted: {predicted_class} (Conf: {confidence:.2f}%)")
    plt.axis('off')
    
    result_path = "prediction_result.png"
    plt.savefig(result_path)
    print(f"Saved prediction visualization to {result_path}")

if __name__ == '__main__':
    main()
