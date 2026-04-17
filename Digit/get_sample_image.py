import tensorflow as tf
from tensorflow.keras.datasets import mnist
import matplotlib.pyplot as plt
import numpy as np

def main():
    print("Loading raw MNIST dataset...")
    (_, _), (x_test, y_test) = mnist.load_data()
    
    # Pick a random image
    idx = np.random.randint(0, len(x_test))
    img = x_test[idx]
    label = y_test[idx]
    print(f"Selected image testing index: {idx}, True Label: {label}")
    
    # Save image
    # MNIST has white digits on black background but typically 
    # plt.imsave saves it as an image. Let's invert it for testing 
    # to mimic a user drawing on a white background (black digit, white background)
    img_inverted = 255 - img
    
    filename = f"sample_digit_{label}.png"
    plt.imsave(filename, img_inverted, cmap='gray')
    print(f"Saved {filename}")

if __name__ == '__main__':
    main()
