const express = require("express");
const axios = require("axios");
const fs = require("fs");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5000;

let dataset = [];

async function loaddata(){
    if (fs.existsSync("products.json")){
        const data = fs.readFileSync("products.json");
        dataset = JSON.parse(data);
        return;
    }
    try {
        const tokenResponse = await axios.post("https://t4e-testserver.onrender.com/api/public/token",
            {
                studentId : "E0223006",
                set: "setB",
                password: "672598"
            }
        );
        token = tokenResponse.data.token;
        console.log("Token Received : ", token);
        console.log("URL : ", tokenResponse.data.dataUrl);

        const dataResponse = await axios.get("https://t4e-testserver.onrender.com/api/private/setB",
            {
                headers:
                {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        console.log("Data Struture : ", dataResponse.data);
        dataset = dataResponse.data.data.products
        fs.writeFileSync("products.json", JSON.stringify(dataset,null,2));
        console.log("Dataset Loaded");
    }
    catch(error){
        if (error.response){
            console.log("API Error : ", error.response.data);
        }
        else{
            console.log(error.message);
        }
    }
}

// Question 1
app.get("/products/top-rated",(req,res) =>
{
    const topRatedProducts = dataset.filter(product => product.rating >= 4.5);
    res.json(
        {
            topRatedProducts : topRatedProducts
        }
    );
});

// Question - 3
app.get("/products/filter", (req,res) => 
{
    const category = req.query.category ;
    if (!category){
        return res.status(400).json({error:"Category query parameter is required"});
    }
    const filterproducts = dataset.filter(product => product.category == category);
    res.json(
        { 
            filterproducts : filterproducts
        }
    );
});

// Question - 5
app.get("/products/inventory/summary",(req,res) =>
{
    const totalstock = dataset.reduce((a, p) => a + p.stock, 0);
    const totalInventoryValue = dataset.reduce((a, p) => a + (p.price * p.stock), 0);
    res.json(
        {
            totalstock : totalstock,
            totalInventoryValue : totalInventoryValue
        }
    );    
});

// Question - 2 
app.get("/products/:id",(req,res) =>
{
    const id = req.params.id;
    const product = dataset.find(p => p.id == id);
    if (!product){
        return res.status(404).json({error:"404 Error - Not Found "});
    }
    res.json(
        {
            product : product
        }
    );
});

// Question - 4
app.get("/products/discount/:id", (req, res) => {
    const id = req.params.id;
    const product = dataset.find(p => p.id == id);
    if (!product) {
        return res.status(404).json({ error: "404 Error - Not Found " });
    }
    const discount = product.discount || 0;
    const discountedPrice = product.price - (product.price * discount / 100);
    res.json({
        product: product,
        discountedPrice: discountedPrice
    });
});

async function start(){
    await loaddata();
    app.listen(PORT, () => {
        console.log(`Server is running on port https://localhost:${PORT}`);
    });
}
start();