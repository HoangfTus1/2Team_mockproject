import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Tutorial from '../components/Tutorial.jsx';

export default function TutorialPage() {
  const navigate = useNavigate();
  useEffect(() => { document.title = 'Tutorial | Horde Survival'; }, []);
  return <Tutorial onExit={() => navigate('/menu')} />;
}
