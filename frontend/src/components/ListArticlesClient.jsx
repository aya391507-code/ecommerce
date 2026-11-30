import { useEffect, useState } from "react"
import Cardarticle from "./CardArticle"
import axios from "axios"
const Listarticlesclient = () => {
    const[articles,setArticles]=useState([])  
    const getarticles=()=>{
        try {
            axios.get("http://localhost:3001/api/articles").then(res=>
                
               {
                setArticles(res.data)
                console.log(res)
               }
            )
            
        } catch (error) {
            console.log(error)
        }     
    }
useEffect(()=>{
    getarticles()
},[])
  return (
    <div className="container my-4">
      <h1 className="mb-4">Nos articles</h1>
      <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
        {
          articles.map((art,index)=>
            <div className="col" key={art._id || index}>
              <Cardarticle article={art}/>
            </div>
          )
        }
      </div>
    </div>
  )
}

export default Listarticlesclient
