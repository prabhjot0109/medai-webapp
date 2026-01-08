# medAI - Medical AI Assistant

## Project Overview
medAI is a comprehensive medical artificial intelligence assistant developed for the Prayatna Hackathon. This application combines multiple AI technologies to provide various healthcare-related services through a user-friendly interface.

## Key Features

### 1. Medical Chatbot
An intelligent chatbot capable of understanding medical queries and providing relevant information about diseases and their symptoms. The system uses natural language processing techniques to interpret user inputs and respond appropriately.

### 2. Disease Prediction from Symptoms
Users can describe their symptoms, and the system uses machine learning to predict possible diseases based on those symptoms. The system provides predictions with confidence scores to help users understand the likelihood of each diagnosis.

### 3. X-Ray Image Analysis
The system can analyze medical X-ray images and classify them into 15 different categories of medical conditions, providing a powerful tool for preliminary diagnosis.

### 4. Medicine Information Extraction
Using Optical Character Recognition (OCR), the system can extract information from images of medicine labels or prescriptions and provide details about the medicine from a comprehensive database.

### 5. User-friendly GUI
A clean, dark-themed graphical user interface built with Tkinter that makes it easy for users to interact with all features of the application.

## Technical Architecture

### GUI Component
- Built using Python's Tkinter library
- Multi-window architecture with MainWindow, SecondWindow, and ThirdWindow classes
- Custom-designed assets for a professional appearance
- Responsive design with proper event handling

### Disease Prediction Models

#### 1. Symptom-Based Prediction (Local Model)
- **Algorithm**: Random Forest Classifier
- **Dataset**: Trained on a comprehensive dataset of symptoms and diseases
- **Features**: 132 different symptom indicators as binary features
- **Classes**: Multiple disease categories including Fungal infection, Allergy, GERD, etc.
- **Accuracy**: 97.6% on test data
- **Implementation**: Scikit-learn RandomForestClassifier with optimized hyperparameters

#### 2. Symptom-Based Prediction (API Model)
- **Model**: Integration with Hugging Face's API (duxprajapati/symptom-disease-model)
- **Input**: Text description of symptoms
- **Output**: Top 5 predicted diseases with confidence scores
- **Visualization**: Matplotlib pie charts for result visualization

### Medical Chatbot Architecture

#### NLP Component
- **Tokenization**: NLTK for text processing
- **Feature Extraction**: Bag-of-words approach
- **Stemming**: Porter Stemmer for word normalization

#### Neural Network Model
- **Architecture**: 3-layer feedforward neural network
- **Input Layer**: Size based on vocabulary
- **Hidden Layer**: 8 neurons with ReLU activation
- **Output Layer**: Number of disease categories
- **Training**: Trained with PyTorch using CrossEntropyLoss and Adam optimizer

### X-Ray Classification Model
- **Base Architecture**: DenseNet169 (pretrained)
- **Modifications**:
  - Modified first convolution layer to accept grayscale images
  - Modified classifier to output 15 classes
- **Classes**: Atelectasis, Cardiomegaly, Effusion, Infiltration, Mass, Nodule, Pneumonia, Pneumothorax, Consolidation, Edema, Emphysema, Fibrosis, Pleural_Thickening, Hernia, No Finding
- **Implementation**: PyTorch with transfer learning

### OCR Component
- **Library**: pytesseract for text extraction from images
- **Processing**: Regular expressions for text cleaning
- **Database**: Integration with a CSV database of medicine information

## File Structure
```
medAI/
├── data.pth                  # Trained chatbot model data
├── finalized_model.sav       # Trained disease prediction model
├── symptom.pth               # Additional model data
├── Image/                    # X-ray image analysis components
│   ├── CustomDataset.py
│   ├── model.ipynb
│   └── Model/
│       └── XRaydensenet.pth  # Pre-trained X-ray model
├── Interface/                # Main GUI and integration components
│   ├── gui_base.py           # Main window implementation
│   ├── gui_win1.py           # Chatbot window implementation
│   ├── gui_win2.py           # X-ray window implementation
│   ├── OCR.py                # OCR functionality for medicine detection
│   ├── prediction_script.py  # X-ray prediction implementation
│   ├── assests_baseui/       # UI assets for main window
│   ├── assests_ui1/          # UI assets for chatbot window
│   ├── assests_ui2/          # UI assets for X-ray window
│   └── Chatbot/              # Chatbot components
│       ├── chat.py           # Chatbot main implementation
│       ├── disease_prediction_model.py  # API integration for prediction
│       ├── model.py          # Neural network model definition
│       ├── nltk_utilis.py    # NLP utilities
│       ├── train.py          # Training script for chatbot
│       └── Datasets/         # Training and reference data
│           ├── disease_symptoms.csv
│           ├── intents.json
│           ├── medicine_data.csv
│           └── ...
```

## Technical Deep Dive

### Chatbot Implementation
The chatbot uses a bag-of-words representation combined with a neural network to classify user queries into intents. The system then retrieves predefined responses based on the classified intent, enhancing it with disease-specific information when applicable.

```python
# Neural network architecture
class NeuralNet(nn.Module):
    def __init__(self, input_size, hidden_size, num_classes):
        super(NeuralNet, self).__init__()
        self.l1 = nn.Linear(input_size, hidden_size)
        self.l2 = nn.Linear(hidden_size, hidden_size)
        self.l3 = nn.Linear(hidden_size, num_classes)
        self.relu = nn.ReLU()

    def forward(self, x):
        out = self.l1(x)
        out = self.relu(out)
        out = self.l2(out)
        out = self.relu(out)
        out = self.l3(out)
        return out
```

### Disease Prediction Process
1. User inputs symptoms via text
2. Text is processed and converted to feature vector
3. The RandomForest model predicts the most likely disease
4. For enhanced prediction, the text is also sent to the Hugging Face API
5. Results are displayed with confidence levels

### X-Ray Classification Process
1. User uploads an X-ray image
2. Image is preprocessed (resized, normalized)
3. The DenseNet169 model analyzes the image
4. The system returns the classification result with the condition name

```python
# DenseNet169 model adaptation for X-ray classification
class DenseNet169(nn.Module):
    def __init__(self, num_classes):
        super(DenseNet169, self).__init__()
        self.densenet169 = models.densenet169(weights=True)
        in_features = self.densenet169.classifier.in_features
        self.densenet169.classifier = nn.Linear(in_features, num_classes)
        self.densenet169.features.conv0 = nn.Conv2d(
            1, 64, kernel_size=(7, 7), stride=(2, 2), padding=(3, 3), bias=False
        )

    def forward(self, x):
        x = self.densenet169(x)
        return x
```

### OCR Implementation
The OCR system uses pytesseract to extract text from images of medicine labels or prescriptions. The extracted text is processed and matched against a database of medicines to retrieve detailed information.

## Future Enhancements
- Integration with electronic health records
- Mobile application development
- Addition of more disease categories
- Enhanced conversational capabilities for the chatbot
- Real-time symptom analysis

## Conclusion
medAI demonstrates the powerful capabilities of applying artificial intelligence in healthcare. By combining multiple AI technologies—NLP, computer vision, and machine learning—the system provides a comprehensive tool that can assist with preliminary medical diagnosis and information retrieval.
