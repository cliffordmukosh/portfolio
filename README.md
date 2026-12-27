# Clifford Mukosh: portfolio

Static site, no build step: https://cliffordmukosh.github.io/portfolio/

## Run locally
```bash
npx serve .
```

## Spam detector demo
The home page runs a scikit-learn model (TF-IDF and logistic regression) in the browser. `data/spam-model.json` holds its exported weights and `js/spam.js` does the scoring.

Training data: [UCI SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) by Tiago Almeida and José María Gómez Hidalgo.
