// In controllers/contactController.js
const { Contact } = require('../models');
const { contactSchema } = require('../helpers/validator');

// Create Contact (POST)
const createContact = async (req, res) => {
  const { error } = contactSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message);
    return res.status(400).json({ message: 'Validation failed', errors: errorMessages });
  }

  const { name, phone, email, subject, message, subscribe } = req.body;

  try {
    const newContact = await Contact.create({
      name,
      phone,
      email,
      subject,
      message,
      subscribe,
    });

    res.status(201).json({ message: "Contact created successfully", contact: newContact });
  } catch (error) {
    console.error("Error creating contact:", error);
    res.status(500).json({ message: error.message });
  }
};

// Update Contact by ID (PUT)
const updateContact = async (req, res) => {
  const { contactId } = req.params;  // Extracting contactId from the URL
  const { error } = contactSchema.validate(req.body, { abortEarly: false });  // Validation

  if (error) {
    const errorMessages = error.details.map(detail => detail.message);
    return res.status(400).json({ message: 'Validation failed', errors: errorMessages });
  }

  const { name, phone, email, subject, message, subscribe } = req.body;

  try {
    const [updatedRowsCount, [updatedContact]] = await Contact.update(
      { name, phone, email, subject, message, subscribe },
      {
        where: { id: contactId },
        returning: true,  // Sequelize-specific: return the updated record
      }
    );

    if (updatedRowsCount === 0) {
      return res.status(404).json({ message: "Contact not found" });
    }

    res.status(200).json({ message: "Contact updated successfully", contact: updatedContact });
  } catch (error) {
    console.error("Error updating contact:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get all Contacts (GET)
const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.findAll();
    res.status(200).json(contacts);
  } catch (error) {
    console.error("Error fetching contacts:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get Contact by ID (GET)
const getContactById = async (req, res) => {
  const { contactId } = req.params;  // Extracting contactId from the URL

  try {
    const contact = await Contact.findOne({
      where: {
        id: contactId,
      },
    });

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    res.status(200).json(contact);  // Return the contact details
  } catch (error) {
    console.error("Error fetching contact:", error);
    res.status(500).json({ message: error.message });
  }
};

// Delete Contact by ID (DELETE)
const deleteContact = async (req, res) => {
  const { contactId } = req.params;  // Extracting contactId from the URL

  try {
    const deletedContact = await Contact.destroy({
      where: {
        id: contactId,
      },
    });

    if (!deletedContact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    res.status(200).json({ message: "Contact deleted successfully" });
  } catch (error) {
    console.error("Error deleting contact:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createContact, getContacts, getContactById, updateContact, deleteContact };
