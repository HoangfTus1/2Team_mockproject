import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CharacterSelect from '../components/CharacterSelect.jsx';

export default function CharacterSelectPage() {
  const navigate = useNavigate();
  useEffect(() => { document.title = 'Choose student | Horde Survival'; }, []);
  // TODO: when the Level Setup page exists, navigate('/level-setup') here instead.
  return <CharacterSelect onBack={() => navigate('/menu')} onConfirm={() => navigate('/menu')} />;
}
