import React, { Component } from 'react';
import { Spinner } from 'react-bootstrap';
// reactstrap components
import {
  Card, CardBody, Col, Row
} from "reactstrap";
import Land from "../artifacts/Land.json";
import getWeb3 from "../getWeb3";
import { getIpfsUrl } from "../ipfsUtils";
import "../index.css";

class viewImage extends Component {
  constructor(props) {
    super(props)

    this.state = {
      LandInstance: undefined,
      account: null,
      web3: null,
      rows: [],
      loading: true,
      error: null,
    }
  }

  componentDidMount = async () => {
    // For refreshing page only once
    if (!window.location.hash) {
      window.location = window.location + '#loaded';
      window.location.reload();
      return;
    }

    try {
      const web3 = await getWeb3();
      const accounts = await web3.eth.getAccounts();
      const networkId = await web3.eth.net.getId();
      const deployedNetwork = Land.networks[networkId];
      const instance = new web3.eth.Contract(
        Land.abi,
        deployedNetwork && deployedNetwork.address,
      );

      this.setState({ LandInstance: instance, web3: web3, account: accounts[0] });

      var count = await instance.methods.getLandsCount().call();
      count = parseInt(count);
      console.log('Land count:', count);

      const rows = [];

      for (var i = 1; i <= count; i++) {
        // Fetch all land details directly via web3
        const [area, city, state, price, pid, survey, landImg, document] = await Promise.all([
          instance.methods.getArea(i).call(),
          instance.methods.getCity(i).call(),
          instance.methods.getState(i).call(),
          instance.methods.getPrice(i).call(),
          instance.methods.getPID(i).call(),
          instance.methods.getSurveyNumber(i).call(),
          instance.methods.getImage(i).call(),
          instance.methods.getDocument(i).call(),
        ]);

        const imgSrc = landImg && landImg !== '' && landImg !== '0'
          ? getIpfsUrl(landImg)
          : null;

        const docUrl = document && document !== '' && document !== '0'
          ? getIpfsUrl(document)
          : null;

        const landIndex = i;
        rows.push(
          <Col xs="6" key={landIndex}>
            <div className="post-module">
              <div className="thumbnail">
                <div className="date">
                  <div className="day">{landIndex}</div>
                </div>
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt={`Land ${landIndex}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center',
                      display: 'block',
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div style={{ textAlign: 'center', color: '#999', background: '#f5f5f5', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    No image available
                  </div>
                )}
              </div>

              <div className="post-content">
                <div className="category">Land #{landIndex}</div>
                <h1 className="title">{area} Sq. m.</h1>
                <h2 className="sub_title">{city}, {state}</h2>
                <p className="description">
                  PID: {pid}<br />
                  Survey No.: {survey}
                </p>
                <div className="post-meta">
                  <span className="timestamp">Price in ETH: {price}</span>
                </div>
                <div className="post-meta">
                  <span className="timestamp">
                    {docUrl ? (
                      <>View Verified Land &nbsp;<a href={docUrl} target="_blank" rel="noreferrer">Document</a></>
                    ) : (
                      <span style={{ color: '#999' }}>No document available</span>
                    )}
                  </span>
                </div>
                <div>
                  <a href='http://127.0.0.1:5501/index.html'>View in 360 degree</a>
                </div>
              </div>
            </div>
          </Col>
        );
      }

      this.setState({ rows, loading: false });
      console.log('Loaded', rows.length, 'land cards');

    } catch (error) {
      console.error('Failed to load land data:', error);
      this.setState({ error: error.message, loading: false });
    }
  };

  render() {
    const { web3, loading, error, rows } = this.state;

    if (!web3) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <Spinner animation="border" variant="primary" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="content">
          <Row>
            <Col xs="12">
              <Card>
                <CardBody>
                  <h4 style={{ color: 'red' }}>Error loading land data</h4>
                  <p>{error}</p>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </div>
      );
    }

    if (loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <Spinner animation="border" variant="primary" />
          <span style={{ marginLeft: '10px' }}>Loading land images...</span>
        </div>
      );
    }

    if (rows.length === 0) {
      return (
        <div className="content">
          <Row>
            <Col xs="12">
              <Card>
                <CardBody>
                  <h4>No lands found on the blockchain.</h4>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </div>
      );
    }

    return (
      <div className="content">
        <Row>
          {rows}
        </Row>
      </div>
    );
  }
}

export default viewImage;