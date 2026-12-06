"""Optional LSTM training demo. Requires Python 3.10 and requirements-lstm.txt."""
import os
import pickle
import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Embedding, LSTM, Dense, Dropout

DATA_FILE = "data/job_descriptions.csv"
MODEL_DIR = "models"
SEQ_LEN = 80
os.makedirs(MODEL_DIR, exist_ok=True)
df = pd.read_csv(DATA_FILE).fillna("")
text = "\n".join(
    f"job title: {r['job_title']}\nskills: {r['skills']}\nqualification: {r['qualification']}\nexperience: {r['experience']}\njob description: {r['description']}"
    for _, r in df.iterrows()
).lower()
chars = sorted(set(text))
char_to_id = {c:i for i,c in enumerate(chars)}
id_to_char = {i:c for c,i in char_to_id.items()}
encoded = np.array([char_to_id[c] for c in text], dtype=np.int32)
X, y = [], []
for i in range(len(encoded)-SEQ_LEN):
    X.append(encoded[i:i+SEQ_LEN]); y.append(encoded[i+SEQ_LEN])
X, y = np.asarray(X, dtype=np.int32), np.asarray(y, dtype=np.int32)
model = Sequential([Embedding(len(chars),64), LSTM(96,return_sequences=True), Dropout(.2), LSTM(96), Dense(len(chars),activation="softmax")])
model.compile(optimizer="adam",loss="sparse_categorical_crossentropy")
model.fit(X,y,epochs=40,batch_size=32,validation_split=.1,shuffle=False)
model.save(os.path.join(MODEL_DIR,"lstm_model.keras"))
with open(os.path.join(MODEL_DIR,"tokenizer.pkl"),"wb") as f: pickle.dump((char_to_id,id_to_char,SEQ_LEN),f)
print("LSTM model and tokenizer saved in models/.")
print("Note: a small character-level dataset is only a demonstration and may not generate fluent text.")
