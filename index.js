const MyFramework = require('./framework');
const fs = require('fs');
const app = new MyFramework();
const PORT = 3000;

const readDB = (file) => JSON.parse(fs.readFileSync(`./db/${file}.json`, 'utf-8'));
const writeDB = (file, data) => fs.writeFileSync(`./db/${file}.json`, JSON.stringify(data, null, 2));

app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

app.get('/units', (req, res) => {
    const data = readDB('units');
    res.status(200).json(data.units);
});

app.get('/units/:id', (req, res) => {
    const data = readDB('units');
    const unit = data.units.find(u => u.id === req.params.id);
    if (!unit) return res.status(404).json({ error: 'Unit not found' });
    res.status(200).json(unit);
});

app.post('/units', (req, res) => {
    const data = readDB('units');
    const newUnit = {
        id: 'u' + Date.now(),
        name: req.body.name,
        size: Number(req.body.size),
        isCombatReady: Boolean(req.body.isCombatReady),
        lastExerciseDate: new Date().toISOString(),
        equipment: req.body.equipment || []
    };
    data.units.push(newUnit);
    writeDB('units', data);
    res.status(201).json(newUnit);
});

app.put('/units/:id', (req, res) => {
    const data = readDB('units');
    const index = data.units.findIndex(u => u.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Unit not found' });

    data.units[index] = {
        id: data.units[index].id,
        name: req.body.name,
        size: Number(req.body.size),
        isCombatReady: Boolean(req.body.isCombatReady),
        lastExerciseDate: new Date().toISOString(),
        equipment: req.body.equipment || []
    };

    writeDB('units', data);
    res.status(200).json(data.units[index]);
});

app.patch('/units/:id', (req, res) => {
    const data = readDB('units');
    const index = data.units.findIndex(u => u.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Unit not found' });

    data.units[index] = {
        ...data.units[index],
        ...req.body,
        lastExerciseDate: new Date().toISOString()
    };

    writeDB('units', data);
    res.status(200).json(data.units[index]);
});

app.delete('/units/:id', (req, res) => {
    const data = readDB('units');
    const initialLength = data.units.length;
    data.units = data.units.filter(u => u.id !== req.params.id);
    if (data.units.length === initialLength)
        return res.status(404).json({ error: 'Unit not found' });

    writeDB('units', data);
    res.status(200).json({ message: 'Unit deleted' });
});

app.get('/officers', (req, res) => {
    const data = readDB('officers');
    res.status(200).json(data.officers);
});

app.get('/officers/:id', (req, res) => {
    const data = readDB('officers');
    const officer = data.officers.find(o => o.id === req.params.id);
    if (!officer) return res.status(404).json({ error: 'Officer not found' });
    res.status(200).json(officer);
});

app.post('/officers', (req, res) => {
    const data = readDB('officers');
    const newOfficer = {
        id: 'o' + Date.now(),
        fullName: req.body.fullName,
        rankLevel: Number(req.body.rankLevel),
        onDuty: Boolean(req.body.onDuty),
        promotionDate: new Date().toISOString(),
        medals: req.body.medals || []
    };
    data.officers.push(newOfficer);
    writeDB('officers', data);
    res.status(201).json(newOfficer);
});

app.put('/officers/:id', (req, res) => {
    const data = readDB('officers');
    const index = data.officers.findIndex(o => o.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Officer not found' });

    data.officers[index] = {
        id: data.officers[index].id,
        fullName: req.body.fullName,
        rankLevel: Number(req.body.rankLevel),
        onDuty: Boolean(req.body.onDuty),
        promotionDate: new Date().toISOString(),
        medals: req.body.medals || []
    };

    writeDB('officers', data);
    res.status(200).json(data.officers[index]);
});

app.patch('/officers/:id', (req, res) => {
    const data = readDB('officers');
    const index = data.officers.findIndex(o => o.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Officer not found' });

    data.officers[index] = {
        ...data.officers[index],
        ...req.body,
        promotionDate: new Date().toISOString()
    };

    writeDB('officers', data);
    res.status(200).json(data.officers[index]);
});

app.delete('/officers/:id', (req, res) => {
    const data = readDB('officers');
    const initialLength = data.officers.length;
    data.officers = data.officers.filter(o => o.id !== req.params.id);
    if (data.officers.length === initialLength)
        return res.status(404).json({ error: 'Officer not found' });

    writeDB('officers', data);
    res.status(200).json({ message: 'Officer deleted' });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});