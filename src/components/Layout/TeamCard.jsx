//import Jetpack from '../../assets/img/jetpack.png';
import Rocket from '../../assets/img/rocket.svg';
import { Card } from 'react-bootstrap';

const year = new Date().getFullYear();

const TeamCard = () => {
    return (
        <Card className="m-3 p-2 shadow">
            <Card.Body>
                <Card.Img className='mx-auto d-block mb-2' variant="top" src={Rocket} alt="Pf" style={{ width : "150px" }}/>
                <Card.Text className="text-center medium">
                Prevención de Fraude
                </Card.Text>
                <span className="medium text-primary d-block text-center">© {year}</span>
            </Card.Body>
        </Card>
    );
}

export default TeamCard;