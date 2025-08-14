import React, { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { XMarkIcon } from '@heroicons/react/24/outline';

const AddInvestmentModal = ({ type, setShowModal }) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    purchaseDate: new Date().toISOString().split('T')[0],
    currency: 'PKR',
  });

  const mutation = useMutation(
    (newInvestment) => axios.post('/api/investments', { ...newInvestment, type }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(`${type.toLowerCase()}Investments`);
        toast.success('Investment added successfully!');
        setShowModal(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to add investment');
      },
    }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const renderGoldFields = () => (
    <>
      <div>
        <label className="label">Item Name</label>
        <input type="text" name="name" onChange={handleChange} className="input" required />
      </div>
      <div>
        <label className="label">Purity</label>
        <select name="goldData.purity" onChange={handleChange} className="input">
          <option value="24K">24K</option>
          <option value="22K">22K</option>
          <option value="21K">21K</option>
          <option value="18K">18K</option>
        </select>
      </div>
      <div>
        <label className="label">Weight (grams)</label>
        <input type="number" name="quantity" onChange={handleChange} className="input" required />
      </div>
      <div>
        <label className="label">Purchase Price per Gram</label>
        <input type="number" name="purchasePrice" onChange={handleChange} className="input" required />
      </div>
      <div>
        <label className="label">Dealer</label>
        <input type="text" name="goldData.dealer" onChange={handleChange} className="input" />
      </div>
      <div>
        <label className="label">Certificate</label>
        <input type="text" name="goldData.certificate" onChange={handleChange} className="input" />
      </div>
    </>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Add {type} Investment</h2>
          <button onClick={() => setShowModal(false)}>
            <XMarkIcon className="h-6 w-6 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'Gold' && renderGoldFields()}
          <div>
            <label className="label">Purchase Date</label>
            <input type="date" name="purchaseDate" value={formData.purchaseDate} onChange={handleChange} className="input" required />
          </div>
          <div className="flex justify-end space-x-3">
            <button type="button" onClick={() => setShowModal(false)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={mutation.isLoading} className="btn-primary">
              {mutation.isLoading ? 'Adding...' : 'Add Investment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddInvestmentModal;