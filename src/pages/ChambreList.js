import React, { useEffect, useState } from "react";
import api from "../api";

function ChambreList() {
    const [chambres, setChambres] = useState([]);

    useEffect(() => { fetchChambres(); }, []);

    const fetchChambres = async () => {
        try {
            const res = await api.get("/chambres");
            setChambres(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const remove = async (id) => {
        if (!window.confirm("Supprimer ?")) return;
        await api.delete(`/chambres/${id}`);
        fetchChambres();
    };

    return (
        <div className="container mt-5">
            <h3>Chambres</h3>
            <table className="table">
                <thead><tr><th>ID</th><th>Numéro</th><th>Type</th><th>Prix</th><th></th></tr></thead>
                <tbody>
                {chambres.map(c => (
                    <tr key={c.id}>
                        <td>{c.id}</td><td>{c.numero}</td><td>{c.type}</td><td>{c.prix}</td>
                        <td><button className="btn btn-sm btn-danger" onClick={() => remove(c.id)}>Suppr</button></td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}

export default ChambreList;
