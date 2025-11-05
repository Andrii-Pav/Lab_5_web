const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;
app.use(cors());
app.use(express.json());

let db = {
    cars: []
};


app.get('/api/cars', (req, res) => {
    res.json(db.cars);
});

app.get('/api/cars/:id', (req, res) => {
    const car = db.cars.find(c => c.id === req.params.id);
    if (car) {
        res.json(car);
    } else {
        res.status(404).json({ message: 'Car not found' });
    }
});

app.post('/api/cars', (req, res) => {
    const newCar = {
        ...req.body,
        id: Date.now().toString()
    };
    db.cars.unshift(newCar);
    res.status(201).json(newCar);
});

app.put('/api/cars/:id', (req, res) => {
    const carIndex = db.cars.findIndex(c => c.id === req.params.id);

    if (carIndex !== -1) {
        const updatedCar = { ...req.body, id: req.params.id };
        db.cars[carIndex] = updatedCar;
        res.json(updatedCar);
    } else {
        res.status(404).json({ message: 'Car not found' });
    }
});

app.delete('/api/cars/:id', (req, res) => {
    const initialLength = db.cars.length;
    db.cars = db.cars.filter(c => c.id !== req.params.id);

    if (db.cars.length !== initialLength) {
        res.status(204).send();
    } else {
        res.status(404).json({ message: 'Car not found' });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});