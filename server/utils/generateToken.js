import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretkey_for_srshopz_jwt_token_auth', {
    expiresIn: '30d',
  });
};

export default generateToken;
