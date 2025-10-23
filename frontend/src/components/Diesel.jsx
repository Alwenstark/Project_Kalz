import React, { useEffect, useState } from 'react';
import { Card, Statistic } from 'antd';
import { FuelOutlined } from '@ant-design/icons';

const Diesel = () => {
  const [dieselPrice, setDieselPrice] = useState(null);

  useEffect(() => {
    const fetchDieselPrice = async () => {
      try {
        const response = await fetch('https://www.cardekho.com/diesel-price-in-tamil-nadu-state');
        const data = await response.json();
        setDieselPrice(data.price);
      } catch (error) {
        console.error('Error fetching diesel price:', error);
      }
    };

    fetchDieselPrice();
  }, []);

  return (
    <Card>
      <Statistic
        title="Current Diesel Price"
        value={dieselPrice ? `₹${dieselPrice}` : 'Loading...'}
        prefix={<FuelOutlined />}
      />
    </Card>
  );
};

export default Diesel;
