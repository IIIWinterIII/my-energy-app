import "./BackBtn.scss"
import { useNavigate } from "react-router-dom";

function BackBtn() {
    const navigate = useNavigate();

    return (
        <div>
            <button onClick={() => navigate(-1)}>Назад</button>
        </div>
    );
}

export default BackBtn;